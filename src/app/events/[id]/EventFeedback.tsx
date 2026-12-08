'use client';

import { useEffect, useState } from 'react';

type FeedbackResponse = { eligible: boolean; rating: number | null; msg?: string };

export default function EventFeedback({ eventId }: { eventId: string }) {
  const [eligible, setEligible] = useState(false);
  const [rating, setRating] = useState(5);
  const [saved, setSaved] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const endpoint = '/api/v1/events/event/' + eventId + '/feedback';

  useEffect(() => {
    const controller = new AbortController();
    const token = localStorage.getItem('token');
    if (!token) return;
    fetch(endpoint, { headers: { Authorization: 'Bearer ' + token }, signal: controller.signal })
      .then(async res => {
        if (!res.ok) return;
        const data = (await res.json()) as FeedbackResponse;
        if (controller.signal.aborted) return;
        setEligible(data.eligible);
        setSaved(data.rating);
        setRating(data.rating ?? 5);
      })
      .catch(() => { if (!controller.signal.aborted) setError('Could not load feedback.'); });
    return () => controller.abort();
  }, [endpoint]);

  async function submit() {
    setSaving(true);
    setError('');
    try {
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { Authorization: 'Bearer ' + localStorage.getItem('token'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating }),
      });
      const data = (await res.json()) as FeedbackResponse;
      if (!res.ok) throw new Error(data.msg || 'Could not save your rating.');
      setSaved(data.rating);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save your rating.');
    } finally {
      setSaving(false);
    }
  }

  if (!eligible) return error ? <p role="status" className="text-sm text-red-300">{error}</p> : null;
  return (
    <form className="mb-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-5" onSubmit={event => { event.preventDefault(); void submit(); }}>
      <label htmlFor="event-feedback-rating" className="font-semibold text-white">How was the event?</label>
      <output htmlFor="event-feedback-rating" className="float-right font-semibold text-yellow-300">{rating}/10</output>
      <input id="event-feedback-rating" type="range" min={1} max={10} step={1} value={rating}
        className="mt-4 block h-9 w-full cursor-pointer accent-yellow-400"
        onChange={event => setRating(event.target.valueAsNumber)} />
      <div aria-hidden className="flex justify-between text-xs text-zinc-400"><span>Needs work</span><span>Best event</span></div>
      <button type="submit" disabled={saving || rating === saved}
        className="mt-4 rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black disabled:opacity-50">
        {saving ? 'Saving...' : rating === saved ? 'Rating saved' : 'Save rating'}
      </button>
      {error && <p role="status" className="mt-2 text-sm text-red-300">{error}</p>}
    </form>
  );
}

