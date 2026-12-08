'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { formatPublishAt, publishInputValue, publishInputToIso } from '@/lib/scheduledPublish';

type CoHost = { userId: string; user: { name: string | null; email: string } };
type Organizer = { role: 'manager' | 'cohost'; status: string; draft?: boolean; coHosts: CoHost[]; publishAt?: string | null };
type OrganizerActionResult = { id?: string; role?: Organizer['role']; status?: string; msg?: string };

export default function EventOrganizerTools({ eventId, name, ended, onStatus }: {
  eventId: string; name: string; ended: boolean; onStatus: (status: string) => void;
}) {
  const router = useRouter();
  const [organizer, setOrganizer] = useState<Organizer | null>(null);
  const [email, setEmail] = useState('');
  const [copy, setCopy] = useState<{ name: string; start: string; end: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [reschedule, setReschedule] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const endpoint = '/api/v1/events/event/' + eventId;

  useEffect(() => {
    const controller = new AbortController();
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch(endpoint + '/organizer', { headers: { Authorization: 'Bearer ' + token }, signal: controller.signal })
      .then(async res => res.ok ? (await res.json()) as Organizer : null)
      .then(data => { if (!controller.signal.aborted) setOrganizer(data?.role ? data : null); })
      .catch(() => {});
    return () => controller.abort();
  }, [endpoint]);

  async function action(path: string, method: string, body?: object, done?: string) {
    setBusy(true);
    setMessage('');
    try {
      const headers = { Authorization: 'Bearer ' + localStorage.getItem('token'), 'Content-Type': 'application/json' };
      const response = await fetch(endpoint + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
      const result = (await response.json()) as OrganizerActionResult;
      if (!response.ok) throw new Error(result.msg || 'Could not complete this action.');
      if (result.id && path === '/clone') {
        router.push('/events/' + result.id);
        return;
      }
      if (result.status) {
        onStatus(result.status);
        setOrganizer(current => current && result.status ? {
          ...current,
          status: result.status,
          draft: path === '/publish' ? false : current.draft,
          publishAt: path === '/publish' ? null : current.publishAt,
        } : current);
      } else {
        const latest = await fetch(endpoint + '/organizer', { headers });
        if (latest.ok) setOrganizer((await latest.json()) as Organizer);
        setEmail('');
      }
      if (path === '/publish' || path === '/publish-at') {
        setReschedule(null);
        router.refresh();
      }
      setMessage(done || result.msg || 'Event updated.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not complete this action.');
    } finally {
      setBusy(false);
    }
  }

  if (!organizer) return null;
  const button = 'rounded-lg border border-zinc-600 px-3 py-2 text-sm font-medium text-white disabled:opacity-50';
  const field = 'rounded-lg border border-zinc-700 bg-black px-3 py-2 text-sm text-white';
  const cancelled = organizer.status === 'cancelled';
  return (
    <section className="space-y-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <h2 className="font-semibold text-white">Organizer tools</h2>
      {(organizer.draft || organizer.publishAt) && !cancelled && (
        <div className="space-y-3 rounded-xl border border-yellow-400/40 bg-yellow-400/10 p-4">
          <p className="text-sm text-yellow-100">
            {organizer.draft ? (
              <><span className="font-semibold">Draft.</span> Only organizers can see this event until a club manager publishes it. Registration stays closed until you publish and open it.</>
            ) : (
              <><span className="font-semibold">Scheduled.</span> Only organizers can see this event until it goes live on {formatPublishAt(organizer.publishAt!)}. Club followers are notified then.</>
            )}
          </p>
          {organizer.role === 'manager' && (
            <div className="flex flex-wrap items-end gap-2">
              <button type="button" className="rounded-lg bg-yellow-400 px-3 py-2 text-sm font-semibold text-black disabled:opacity-50" disabled={busy}
                onClick={() => { if (window.confirm(organizer.draft ? 'Publish this draft and notify club followers?' : 'Publish this event now and notify club followers?')) void action('/publish', 'POST', undefined, organizer.draft ? 'Draft published.' : 'Event is live.'); }}>
                {organizer.draft ? 'Publish draft' : 'Publish now'}
              </button>
              {!organizer.draft && reschedule === null ? (
                <button type="button" className={button} disabled={busy} onClick={() => setReschedule(publishInputValue(organizer.publishAt))}>Change time</button>
              ) : !organizer.draft && (
                <form className="flex flex-wrap items-end gap-2" onSubmit={event => {
                  event.preventDefault();
                  const publishAt = publishInputToIso(reschedule ?? '');
                  if (!publishAt) { setMessage('Choose a valid date and time.'); return; }
                  void action('/publish-at', 'PUT', { publishAt }, 'Publish time updated.');
                }}>
                  <label className="grid gap-1 text-sm text-zinc-200">Goes live at
                    <input type="datetime-local" required className={field} value={reschedule ?? ''} onChange={event => setReschedule(event.target.value)} />
                  </label>
                  <button disabled={busy} className={button}>Save</button>
                  <button type="button" className={button} disabled={busy} onClick={() => setReschedule(null)}>Cancel</button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
      <Link className="text-sm font-semibold text-yellow-300 underline" href={'/events/' + eventId + '/queue'}>Approvals &amp; insights</Link>
      {organizer.role === 'manager' && (
        <>
          <form className="flex flex-wrap items-end gap-2" onSubmit={event => { event.preventDefault(); void action('/cohosts', 'PUT', { email }); }}>
            <label className="grid gap-1 text-sm text-zinc-200">Co-host email
              <input type="email" required className={field} value={email} onChange={event => setEmail(event.target.value)} />
            </label>
            <button disabled={busy} className={button}>Add co-host</button>
          </form>
          <p className="text-xs text-zinc-400">Co-hosts can review registrations and see event insights.</p>
          {organizer.coHosts.length > 0 && <ul className="space-y-2">{organizer.coHosts.map(({ userId, user }) => (
            <li key={userId} className="flex flex-wrap items-center gap-2 text-sm text-zinc-200">
              <span>{user.name || user.email}</span>
              <button type="button" className={button} disabled={busy} onClick={() => void action('/cohosts/' + encodeURIComponent(userId), 'DELETE')}>Remove</button>
            </li>
          ))}</ul>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={button} disabled={busy} onClick={() => setCopy(copy ? null : { name: name + ' (copy)', start: '', end: '' })}>Copy event</button>
            {!organizer.draft && !cancelled && !ended && <>
              <button type="button" className={button} disabled={busy} onClick={() => void action('/registration-state', 'PUT', { open: organizer.status !== 'open' })}>{organizer.status === 'open' ? 'Close registration' : 'Open registration'}</button>
              <button type="button" className={button + ' text-red-300'} disabled={busy} onClick={() => {
                if (window.confirm('Cancel this event and notify registered guests?')) void action('/cancel', 'POST');
              }}>Cancel event</button>
            </>}
          </div>
          {copy && <form className="grid gap-3" onSubmit={event => { event.preventDefault(); void action('/clone', 'POST', copy); }}>
            <p className="text-sm text-zinc-300">The copy is listed with registration closed. It starts with an empty guest list and payment setup.</p>
            <label className="grid gap-1 text-sm text-white">New title<input required maxLength={180} className={field} value={copy.name} onChange={event => setCopy({ ...copy, name: event.target.value })} /></label>
            <label className="grid gap-1 text-sm text-white">Start date<input required type="date" className={field} value={copy.start} onChange={event => setCopy({ ...copy, start: event.target.value })} /></label>
            <label className="grid gap-1 text-sm text-white">End date<input required type="date" className={field} value={copy.end} onChange={event => setCopy({ ...copy, end: event.target.value })} /></label>
            <button disabled={busy} className={button}>Create copy</button>
          </form>}
        </>
      )}
      {message && <p role="status" className="text-sm text-yellow-300">{message}</p>}
    </section>
  );
}

