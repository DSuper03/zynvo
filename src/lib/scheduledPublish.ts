/** Helpers for events that are created now and go live later. */

/** True while the event is waiting to go live. */
export function isScheduledEvent(publishAt: string | null | undefined, now = Date.now()): boolean {
  if (!publishAt) return false;
  const at = Date.parse(publishAt);
  return Number.isFinite(at) && at > now;
}

/** "Fri, 12 Dec, 6:30 pm IST" */
export function formatPublishAt(publishAt: string): string {
  const date = new Date(publishAt);
  if (Number.isNaN(date.getTime())) return publishAt;
  return (
    date.toLocaleString('en-IN', {
      weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata',
    }) + ' IST'
  );
}

/** ISO time → value for an <input type="datetime-local"> in the browser's time zone. */
export function publishInputValue(publishAt: string | null | undefined): string {
  const date = publishAt ? new Date(publishAt) : new Date(Date.now() + 60 * 60_000);
  if (Number.isNaN(date.getTime())) return '';
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

/** <input type="datetime-local"> value (browser time zone) → ISO string, or null if invalid. */
export function publishInputToIso(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Validate and build the creation payload together so invalid schedules cannot leak through. */
export function creationPublishSchedule(
  scheduled: boolean,
  value: string,
  eventStart: number | null,
  now = Date.now(),
): { payload: { publishAt?: string }; error?: string } {
  if (!scheduled) return { payload: {} };
  const publishAt = publishInputToIso(value);
  if (!publishAt) return { payload: {}, error: 'Choose a valid publish date and time.' };
  if (Date.parse(publishAt) <= now)
    return { payload: {}, error: 'Choose a publish time in the future.' };
  if (eventStart === null || !Number.isFinite(eventStart))
    return { payload: {}, error: 'Choose a valid event start date before scheduling.' };
  if (Date.parse(publishAt) >= eventStart)
    return { payload: {}, error: 'The publish time must be before the event starts.' };
  return { payload: { publishAt } };
}
