export type ReferralCounts = {
  submitted: number;
  pending: number;
  approved: number;
  checkedIn: number;
};

export type PersonalReferral = {
  enabled: boolean;
  canShare: boolean;
  code: string | null;
  counts: ReferralCounts;
};

const codePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const storageKey = (eventId: string) => `zynvo_event_referrals:${eventId}`;

function recentCodes(eventId: string): string[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey(eventId)) ?? '[]');
    if (Array.isArray(saved)) {
      return saved.filter((code): code is string => typeof code === 'string' && codePattern.test(code));
    }
  } catch {
    // Some browsers block session storage. The current URL still works.
  }
  return [];
}

export function captureEventReferral(eventId: string, code: string | null) {
  if (!code || !codePattern.test(code)) return;
  try {
    sessionStorage.setItem(storageKey(eventId), JSON.stringify([
      code, ...recentCodes(eventId).filter(previous => previous !== code),
    ].slice(0, 5)));
  } catch {
    // Registration can still use the URL if storage is unavailable.
  }
}

export function eventReferralCodes(eventId: string): string[] {
  const current = new URLSearchParams(window.location.search).get('ref');
  captureEventReferral(eventId, current);
  const previous = recentCodes(eventId);
  return current && codePattern.test(current)
    ? [current, ...previous.filter(code => code !== current)].slice(0, 5)
    : previous.slice(0, 5);
}

export function eventReferralReturnPath(path: string, code: string | null) {
  return code && codePattern.test(code) ? `${path}?ref=${code}` : path;
}
