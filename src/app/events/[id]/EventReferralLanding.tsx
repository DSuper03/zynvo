'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { buildAuthHref } from '@/lib/authReturnTo';
import { captureEventReferral, eventReferralReturnPath } from '@/lib/eventReferrals';

export function EventReferralLanding({ eventId }: { eventId: string }) {
  const code = useSearchParams()?.get('ref') ?? null;
  useEffect(() => captureEventReferral(eventId, code), [eventId, code]);
  return null;
}

export function EventRegistrationSignIn({ path, className }: { path: string; className: string }) {
  const code = useSearchParams()?.get('ref') ?? null;
  return (
    <Link className={className} href={buildAuthHref('/auth/signin', eventReferralReturnPath(path, code))}>
      Sign in for registration details
    </Link>
  );
}
