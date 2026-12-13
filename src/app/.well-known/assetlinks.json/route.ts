import { assetLinks } from '@/lib/appInvite';

// Read the setting on each request, not once at build time.
export const dynamic = 'force-dynamic';

export function GET() {
  return assetLinks(process.env.ANDROID_APP_SHA256_CERT_FINGERPRINTS);
}
