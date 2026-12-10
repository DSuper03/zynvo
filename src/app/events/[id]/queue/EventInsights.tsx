'use client';

import { useEffect, useState } from 'react';
import EventReferralInsights from './EventReferralInsights';

type Insights = {
  settings: { acceptanceBased: boolean; isPaid: boolean; autoApproveSameCollege: boolean; maxParticipants: number | null; canEdit?: boolean };
  counts: Record<string, number>;
  checkedIn: number;
  showUpRate: number | null;
  ratingCount: number;
  ratingAverage: number | null;
  autoApprovedCount: number;
  autoApproved: { userId: string; user: { name: string | null; collegeName: string } }[];
};
type InsightsSettingsUpdate = Partial<Insights['settings']>;

export default function EventInsights({ eventId, refresh }: { eventId: string; refresh: number }) {
  const [insights, setInsights] = useState<Insights | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const endpoint = '/api/v1/events/eventQueue/' + eventId;
  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint + '/insights', {
      headers: { Authorization: 'Bearer ' + localStorage.getItem('token') },
      signal: controller.signal,
    }).then(async (res) => {
      if (!res.ok) throw new Error();
      const data = (await res.json()) as Insights;
      if (!controller.signal.aborted) setInsights(data);
    }).catch(() => { if (!controller.signal.aborted) setError('Could not load event insights.'); });
    return () => controller.abort();
  }, [endpoint, refresh]);

  async function toggle(enabled: boolean) {
    setSaving(true);
    setError('');
    try {
      const res = await fetch(endpoint + '/settings', {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + localStorage.getItem('token'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ autoApproveSameCollege: enabled }),
      });
      const data = (await res.json()) as InsightsSettingsUpdate & { msg?: string };
      if (!res.ok) throw new Error(data.msg || 'Could not save approval settings.');
      setInsights(current => current && ({ ...current, settings: { ...current.settings, ...data } }));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save approval settings.');
    } finally {
      setSaving(false);
    }
  }

  if (!insights) return error ? <p role="status" className="mb-4 text-red-300">{error}</p> : null;
  const { counts, settings, checkedIn, showUpRate, ratingCount, ratingAverage, autoApproved, autoApprovedCount } = insights;
  const metrics = [
    ['Approved', counts.approved ?? 0], ['Pending', counts.pending ?? 0],
    ['Waitlisted', counts.waitlisted ?? 0], ['Declined', counts.rejected ?? 0],
    ['Checked in', checkedIn], ['Show-up rate', showUpRate === null ? 'Unavailable' : Math.round(showUpRate * 100) + '%'],
    ['Average rating', ratingAverage === null ? 'No ratings yet' : ratingAverage.toFixed(1) + '/10 (' + ratingCount + ')'],
  ];
  return (
    <section className="mb-6 rounded-xl border border-neutral-800 bg-neutral-900 p-5">
      <h2 className="font-semibold text-white">Event insights</h2>
      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        {metrics.map(([label, value]) => <div key={label}><dt className="text-neutral-400">{label}</dt><dd className="font-semibold text-white">{value}</dd></div>)}
      </dl>
      {settings.canEdit !== false && settings.acceptanceBased && !settings.isPaid && (
        <label className="mt-4 flex items-center gap-2 text-sm">
          <input className="accent-yellow-400" type="checkbox" checked={settings.autoApproveSameCollege} disabled={saving}
            onChange={event => void toggle(event.target.checked)} />
          Automatically approve new registrants whose profile college matches this event
        </label>
      )}
      {autoApprovedCount > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-yellow-300">{autoApprovedCount} automatically approved</summary>
          <ul className="mt-2 space-y-1">
            {autoApproved.map(({ userId, user }) => <li key={userId}>{user.name || 'Unnamed attendee'} ({user.collegeName})</li>)}
          </ul>
          {autoApprovedCount > autoApproved.length && <p className="mt-2 text-neutral-400">Showing the latest {autoApproved.length}.</p>}
        </details>
      )}
      {error && <p role="status" className="mt-3 text-sm text-red-300">{error}</p>}
      <EventReferralInsights key={eventId} eventId={eventId} refresh={refresh} />
    </section>
  );
}

