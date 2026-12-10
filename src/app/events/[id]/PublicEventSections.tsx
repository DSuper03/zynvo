'use client';

import { type ReactNode, useState } from 'react';
import PublicReferralLeaderboard from './PublicReferralLeaderboard';

export default function PublicEventSections({ eventId, children }: { eventId: string; children: ReactNode }) {
  const [active, setActive] = useState<'overview' | 'referrals'>('overview');
  return (
    <>
      <div role="tablist" aria-label="Event sections" className="app-tabs mb-6 border-b border-app-border">
        {(['overview', 'referrals'] as const).map((tab) => (
          <button key={tab} type="button" role="tab" id={`public-${tab}-tab`} aria-selected={active === tab}
            aria-controls={`public-${tab}-panel`} className="app-tab" onClick={() => setActive(tab)}>
            {tab === 'overview' ? 'Overview' : 'Referrals'}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="public-overview-panel" aria-labelledby="public-overview-tab" hidden={active !== 'overview'}>
        {children}
      </div>
      <div role="tabpanel" id="public-referrals-panel" aria-labelledby="public-referrals-tab" hidden={active !== 'referrals'}>
        {active === 'referrals' && <PublicReferralLeaderboard eventId={eventId} />}
      </div>
    </>
  );
}
