import { PLAY_STORE_PACKAGE } from './playstore';

// App invite links: /app and /app/<token>, plus the files that let the mobile
// app claim those links. The token is the event ID followed by the referrer
// UUID's 16 bytes as 22 characters of unpadded base64url. The mobile app
// builds and reads the same format, so change both together.

// 1–128 characters of event ID, then 22 of UUID. The last character can only be
// A, Q, g or w because it carries two bits of the UUID and four zero bits.
const tokenPattern = /^([a-zA-Z0-9_-]{1,128})([a-zA-Z0-9_-]{21}[AQgw])$/;
const referralCode =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function decodeInvite(token: string) {
  const match = tokenPattern.exec(token);
  if (!match) return null;
  const [, event, encoded] = match;
  const ref = Buffer.from(encoded, 'base64url')
    .toString('hex')
    .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  return referralCode.test(ref) ? { event, ref } : null;
}

function playStoreUrl(referrer?: string) {
  const url = new URL('https://play.google.com/store/apps/details');
  url.searchParams.set('id', PLAY_STORE_PACKAGE);
  if (referrer) url.searchParams.set('referrer', referrer);
  return url.href;
}

const redirect = (location: string, headers?: Record<string, string>) =>
  new Response(null, {
    status: 302,
    headers: { ...headers, Location: location },
  });

export const appRedirect = () => redirect(playStoreUrl());

export function inviteRedirect(token: string, userAgent: string | null) {
  const invite = decodeInvite(token);
  if (!invite) {
    return new Response('This invite link is not valid.', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  const location = /Android/i.test(userAgent ?? '')
    ? playStoreUrl(new URLSearchParams(invite).toString())
    : // Relative on purpose: the destination host never depends on the token.
      `/events/${invite.event}?ref=${invite.ref}`;
  return redirect(location, {
    'Cache-Control': 'private, no-store',
    Vary: 'User-Agent',
  });
}

// An unset or malformed value gives a JSON 404, never a file that names the
// wrong app and never the website's HTML page.
const notConfigured = () =>
  Response.json(
    { error: 'App links are not configured' },
    { status: 404, headers: { 'Cache-Control': 'no-store' } }
  );

/** @param fingerprints Comma-separated SHA-256 signing certificate fingerprints. */
export function assetLinks(fingerprints: string | undefined) {
  const list = (fingerprints ?? '')
    .split(',')
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean);
  if (
    !list.length ||
    !list.every((value) => /^(?:[0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(value))
  ) {
    return notConfigured();
  }
  return Response.json([
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: PLAY_STORE_PACKAGE,
        sha256_cert_fingerprints: list,
      },
    },
  ]);
}

export function appleAppSiteAssociation(teamId: string | undefined) {
  const team = teamId?.trim() ?? '';
  if (!/^[A-Z0-9]{10}$/.test(team)) return notConfigured();
  return Response.json({
    applinks: {
      apps: [],
      details: [
        {
          // The iOS bundle identifier matches the Android package name.
          appID: `${team}.${PLAY_STORE_PACKAGE}`,
          paths: ['/app', '/app/*', '/events/*'],
        },
      ],
    },
  });
}
