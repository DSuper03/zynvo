'use client';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { videoId } from '@/lib/youtubeVideo';

type Stream = {
  title: string;
  videoId: string | null;
  startsAt: string;
  restricted: boolean;
  notify: boolean;
  reminderMinutes: number;
  locked?: boolean;
};
type Draft = Omit<Stream, 'videoId'> & { url: string };
const blank: Draft = {
  title: 'Opening ceremony',
  url: '',
  startsAt: '',
  restricted: false,
  notify: true,
  reminderMinutes: 60,
};

async function load(id: string, token: string, signal: AbortSignal) {
  return (
    await axios.get<{ stream: Stream | null }>(
      '/api/v1/events/event/' + encodeURIComponent(id) + '/livestream',
      {
        signal,
        headers: token ? { authorization: 'Bearer ' + token } : {},
      }
    )
  ).data.stream;
}

export function useStreamForm(
  open: boolean,
  id?: string,
  token?: string | null
) {
  const [draft, set] = useState<Draft | null>(null);
  const [status, ready] = useState(id ? 'Loading livestream...' : '');
  const [dirty, change] = useState(false);
  useEffect(() => {
    if (!open || !id) return;
    const controller = new AbortController();
    ready('Loading livestream...');
    change(false);
    set(null);
    load(id, token || localStorage.getItem('token') || '', controller.signal)
      .then((s) => {
        if (controller.signal.aborted) return;
        if (s && typeof s.notify !== 'boolean') throw Error();
        set(
          s
            ? {
                ...s,
                url: 'https://www.youtube.com/watch?v=' + s.videoId,
                startsAt: new Date(Date.parse(s.startsAt) + 330 * 60000)
                  .toISOString()
                  .slice(0, 16),
              }
            : null
        );
        ready('');
      })
      .catch(() => {
        if (!controller.signal.aborted)
          ready(
            'Livestream settings unavailable. Other edits will preserve them.'
          );
      });
    return () => controller.abort();
  }, [open, id, token]);
  const update = (v: Draft | null) => {
    set(v);
    change(true);
  };
  const start = draft ? Date.parse(draft.startsAt + '+05:30') : NaN;
  const error =
    draft &&
    (!draft.title.trim() || !videoId(draft.url) || !Number.isFinite(start))
      ? 'Add a title, YouTube video link and start time in the livestream section.'
      : '';
  const payload =
    !dirty || status || error
      ? {}
      : {
          livestream: draft
            ? {
                title: draft.title.trim(),
                videoId: videoId(draft.url),
                startsAt: new Date(start).toISOString(),
                restricted: draft.restricted,
                notify: draft.notify,
                reminderMinutes: draft.reminderMinutes,
              }
            : null,
        };
  const fields = (
    <fieldset className="space-y-3 rounded-xl border border-yellow-400/25 bg-yellow-400/5 p-4 text-sm text-white">
      {status ? (
        <p>{status}</p>
      ) : (
        <>
          <label className="flex gap-2 font-semibold text-yellow-400">
            <input
              type="checkbox"
              checked={!!draft}
              onChange={(e) => update(e.target.checked ? blank : null)}
            />{' '}
            YouTube livestream
          </label>
          {draft && (
            <>
              {(['title', 'url', 'startsAt'] as const).map((key, i) => (
                <label key={key} className="block">
                  {
                    [
                      'Broadcast title',
                      'YouTube video or Live URL',
                      'Scheduled start (IST)',
                    ][i]
                  }
                  <input
                    className="mt-1 block w-full rounded-lg border border-white/20 bg-zinc-950 p-2"
                    type={['text', 'url', 'datetime-local'][i]}
                    maxLength={i === 0 ? 100 : undefined}
                    value={draft[key]}
                    onChange={(e) =>
                      update({ ...draft, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
              {draft.url && !videoId(draft.url) && (
                <p className="text-red-300">
                  Paste an HTTPS YouTube video link, not a channel link.
                </p>
              )}
              {(['restricted', 'notify'] as const).map((key, i) => (
                <label key={key} className="flex gap-2">
                  <input
                    type="checkbox"
                    checked={draft[key]}
                    onChange={(e) =>
                      update({ ...draft, [key]: e.target.checked })
                    }
                  />
                  {
                    [
                      'Only confirmed participants can see the link on Zynvo',
                      'Email and notify confirmed participants about scheduling, changes and start',
                    ][i]
                  }
                </label>
              ))}
              {draft.notify && (
                <label className="block">
                  Reminder before the broadcast
                  <select
                    className="mt-1 block w-full rounded-lg border border-white/20 bg-zinc-950 p-2"
                    value={draft.reminderMinutes}
                    onChange={(e) =>
                      update({
                        ...draft,
                        reminderMinutes: Number(e.target.value),
                      })
                    }
                  >
                    <option value={60}>1 hour before</option>
                    <option value={120}>2 hours before</option>
                    <option value={0}>No advance reminder</option>
                  </select>
                </label>
              )}
              <p>The watch link opens at the scheduled time (IST).</p>
              {draft.restricted && (
                <p>
                  Use an unlisted video. Anyone with the YouTube URL can share
                  it.
                </p>
              )}
            </>
          )}
          {!draft && dirty && id && (
            <p>Saving will remove the livestream and cancel its reminders.</p>
          )}
        </>
      )}
    </fieldset>
  );
  return { fields, error, payload };
}

export function StreamCard({ id, access }: { id: string; access: string }) {
  const [stream, set] = useState<Stream | null>(null);
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const controller = new AbortController();
    set(null);
    let timer: ReturnType<typeof setTimeout>;
    let request = 0;
    const refresh = () => {
      clearTimeout(timer);
      const current = ++request;
      return;
      load(id, localStorage.getItem('token') || '', controller.signal)
        .then((s) => {
          if (controller.signal.aborted || current !== request) return;
          set(s);
          tick(Date.now());
          if (s) {
            const delay = Date.parse(s.startsAt) - Date.now();
            timer = setTimeout(
              refresh,
              delay > 0 ? Math.min(delay + 100, 60000) : 60000
            );
          }
        })
        .catch(() => {
          if (controller.signal.aborted || current !== request) return;
          set(null);
          timer = setTimeout(refresh, 30000);
        });
    };
    void refresh();
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      clearTimeout(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [id, access]);
  const starts = Date.parse(stream?.startsAt || '');
  useEffect(() => {
    tick(Date.now());
    if (!(starts > Date.now())) return;
    const timer = setInterval(() => {
      tick(Date.now());
      if (Date.now() >= starts) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [starts]);
  if (!stream) return null;
  const remaining = Math.ceil((starts - now) / 1000);
  const video = stream.videoId;
  return (
    <section className="space-y-3 rounded-2xl border border-red-400/25 bg-zinc-950 p-5 text-white">
      <p className="text-xs font-semibold uppercase tracking-widest text-red-400">
        YouTube livestream
      </p>
      <h3 className="text-xl font-bold">{stream.title}</h3>
      <p>
        {new Date(starts).toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: 'Asia/Kolkata',
        })}{' '}
        IST
      </p>
      {remaining > 0 && (
        <p className="tabular-nums text-yellow-400">
          Starts in {Math.floor(remaining / 3600)}h{' '}
          {Math.floor(remaining / 60) % 60}m {remaining % 60}s
        </p>
      )}
      {remaining > 0 ? (
        <p>The watch link opens at the scheduled time.</p>
      ) : video ? (
        <>
          {remaining <= 0 && (
            <iframe
              className="aspect-video w-full rounded-xl"
              title={stream.title}
              src={'https://www.youtube-nocookie.com/embed/' + video}
              allowFullScreen
              allow="encrypted-media; picture-in-picture"
            />
          )}
          <a
            className="inline-block rounded-lg bg-red-600 px-4 py-2 font-semibold"
            href={'https://www.youtube.com/watch?v=' + video}
            target="_blank"
            rel="noopener noreferrer"
          >
            Watch on YouTube
          </a>
        </>
      ) : (
        <p>
          {stream.locked
            ? 'Sign in with a confirmed registration to watch.'
            : 'Waiting for the scheduled start...'}
        </p>
      )}
    </section>
  );
}
