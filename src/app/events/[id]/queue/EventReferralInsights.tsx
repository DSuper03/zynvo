'use client';

import { useEffect, useState } from 'react';
import type { ReferralCounts } from '@/lib/eventReferrals';

type Report = {
  enabled: boolean;
  canEdit: boolean;
  counts: ReferralCounts;
  leaders: (ReferralCounts & { referrerId: string; name: string | null })[];
};

const metrics = [
  ['submitted', 'Submitted'],
  ['pending', 'Awaiting confirmation'],
  ['approved', 'Confirmed'],
  ['checkedIn', 'Checked in'],
] as const;

export default function EventReferralInsights({ eventId, refresh = 0, standalone = false, onSettingsChange }: {
  eventId: string;
  refresh?: number;
  standalone?: boolean;
  onSettingsChange?: () => void;
}) {
  const [report, setReport] = useState<Report | null>(null);
  const [hidden, setHidden] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [retry, setRetry] = useState(0);
  const endpoint = `/api/v1/events/eventQueue/${encodeURIComponent(eventId)}/referrals`;

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    void fetch(endpoint, {
      headers: { authorization: `Bearer ${localStorage.getItem('token')}` },
      signal: controller.signal,
    }).then(async response => {
      if (standalone && (response.status === 401 || response.status === 403)) {
        if (!controller.signal.aborted) setHidden(true);
        return;
      }
      if (!response.ok) throw new Error();
      const data = await response.json() as Report;
      if (!controller.signal.aborted) setReport(data);
    }).catch(() => {
      if (!controller.signal.aborted) setError('Could not load event referrals.');
    });
    return () => controller.abort();
  }, [endpoint, refresh, retry, standalone]);

  async function update(enabled: boolean) {
    setSaving(true);
    setError('');
    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          authorization: `Bearer ${localStorage.getItem('token')}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({ enabled }),
      });
      if (!response.ok) throw new Error();
      setReport(current => current && { ...current, enabled });
      onSettingsChange?.();
    } catch {
      setError('Could not update referrals. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (hidden || (standalone && !report && !error)) return null;

  return (
    <section className={standalone ? 'app-card p-4' : 'mt-6 border-t border-neutral-800 pt-4'}>
      <h3 className="text-sm font-semibold text-white">{standalone ? 'Organizer settings' : 'Event referrals'}</h3>
      {report ? (
        <>
          {report.canEdit ? (
            <label className="mt-3 flex items-center gap-2 text-sm text-zinc-200">
              <input type="checkbox" className="accent-yellow-400" checked={report.enabled}
                disabled={saving} onChange={event => void update(event.target.checked)} />
              Enable invite links and the public leaderboard
            </label>
          ) : <p className="mt-2 text-sm text-zinc-400">Referrals {report.enabled ? 'enabled' : 'disabled'}.</p>}
          {(report.enabled || report.counts.submitted > 0) && (
            <>
              <dl className="my-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                {metrics.map(([key, label]) => (
                  <div key={key}>
                    <dt className="text-zinc-400">{label}</dt>
                    <dd className="font-semibold text-white">{report.counts[key]}</dd>
                  </div>
                ))}
              </dl>
              {!standalone && (report.leaders.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm text-zinc-200">
                    <caption className="mb-2 text-left font-medium text-white">Top referrers by confirmed registrations</caption>
                    <thead className="text-xs text-zinc-400">
                      <tr>
                        <th scope="col" className="py-2 pr-3">Student</th>
                        {metrics.map(([key, label]) => <th scope="col" key={key} className="py-2 pr-3">{label}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {report.leaders.map((row, index) => (
                        <tr key={row.referrerId} className="border-t border-neutral-800">
                          <th scope="row" className="py-2 pr-3 font-medium">{index + 1}. {row.name || 'Unnamed student'}</th>
                          {metrics.map(([key]) => <td key={key} className="py-2 pr-3">{row[key]}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : <p className="text-sm text-zinc-400">No referred registrations yet.</p>)}
            </>
          )}
        </>
      ) : !error && <p role="status" className="mt-2 text-sm text-zinc-400">Loading referrals…</p>}
      {error && (
        <p role="status" className="mt-3 text-sm text-red-300">
          {error} {!report && <button type="button" onClick={() => setRetry(value => value + 1)} className="underline">Retry</button>}
        </p>
      )}
    </section>
  );
}
