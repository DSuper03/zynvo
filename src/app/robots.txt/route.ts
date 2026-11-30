import { NextResponse } from 'next/server';
export async function GET() {
  return new NextResponse(
    `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /dashboard
Disallow: /auth/
Disallow: /createPost
Disallow: /verification-mail
Disallow: /verify-event/
Disallow: /verify-pass/
Disallow: /ticket/
Sitemap: https://www.zynvosocial.com/sitemap.xml
`,
    {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    }
  );
}
