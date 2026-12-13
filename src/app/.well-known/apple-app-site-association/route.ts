import { appleAppSiteAssociation } from '@/lib/appInvite';

// Read the setting on each request, not once at build time.
export const dynamic = 'force-dynamic';

export function GET() {
  return appleAppSiteAssociation(process.env.APPLE_TEAM_ID);
}
