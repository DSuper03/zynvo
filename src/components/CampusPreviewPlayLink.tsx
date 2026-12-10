'use client';

import { useFeatureFlag } from '@/hooks/useFeatureFlag';
import { discoveryStoreUrl, type DiscoveryPlacement } from '@/lib/playstore';

export default function CampusPreviewPlayLink({ placement }: { placement: DiscoveryPlacement }) {
  // Default-on preserves the existing CTA when the flag has not been created
  // or while PostHog is still loading. Create `app-download-cta` in PostHog
  // when you want a remote kill switch for this low-risk surface.
  const appDownloadCta = useFeatureFlag('app-download-cta');
  if (appDownloadCta === false) return null;

  return (
    <a
      data-app-download={placement}
      href={discoveryStoreUrl(placement)}
      className="inline-block rounded-full bg-yellow-400 px-4 py-2 text-sm font-semibold text-black hover:bg-yellow-300"
    >
      Get Zynvo on Google Play
    </a>
  );
}
