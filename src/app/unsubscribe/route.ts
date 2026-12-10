import { NextRequest } from 'next/server';

import { getServerEnv } from '@/lib/server/env';

export const dynamic = 'force-dynamic';

/**
 * Public unsubscribe page, served on www.zynvosocial.com and proxied to the
 * Worker so the same signed link works from the email footer and Gmail's
 * one-click POST. No auth, no proxy secret, no caching.
 */
async function forward(request: NextRequest, method: 'GET' | 'POST') {
  const target = new URL('/unsubscribe', getServerEnv().BACKEND_BASE_URL);
  request.nextUrl.searchParams.forEach((value, key) =>
    target.searchParams.set(key, value)
  );

  const upstream = await fetch(target, {
    method,
    cache: 'no-store',
    headers:
      method === 'POST'
        ? {
            'content-type':
              request.headers.get('content-type') ||
              'application/x-www-form-urlencoded',
          }
        : { accept: 'text/html' },
    body: method === 'POST' ? await request.text() : undefined,
  });

  return new Response(await upstream.arrayBuffer(), {
    status: upstream.status,
    headers: {
      'content-type':
        upstream.headers.get('content-type') || 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}

export async function GET(request: NextRequest) {
  return forward(request, 'GET');
}

export async function POST(request: NextRequest) {
  return forward(request, 'POST');
}
