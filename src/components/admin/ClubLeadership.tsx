'use client';

import axios from 'axios';
import { useCallback, useEffect, useState, type ComponentProps } from 'react';
import { useRouter } from 'next/navigation';
import ClubHeadsManager, { type ClubHead } from './ClubHeadsManager';
import ParentClubManager from './ParentClubManager';

export type ManagedClub = { id: string; name: string; canEdit: boolean };
export type StructureSummary = Parameters<
  NonNullable<ComponentProps<typeof ParentClubManager>['onStructureChange']>
>[0];

type Props = Omit<ComponentProps<typeof ClubHeadsManager>, 'canEdit' | 'onHeadsChange'> & {
  clubName: string;
  collegeName: string;
  /** When embedded inside the tabbed admin workspace, hides the duplicate header & sub-tabs. */
  embedded?: boolean;
  onAccessLoaded?: (clubs: ManagedClub[], isAdmin: boolean, canEdit: boolean) => void;
  onHeadsChange?: (heads: ClubHead[], usedSeats: number, maxHeads: number) => void;
  onStructureChange?: (summary: StructureSummary) => void;
  onPendingChange?: (count: number) => void;
  refreshStructureKey?: number;
};

export default function ClubLeadership({
  clubName,
  collegeName,
  embedded = false,
  onAccessLoaded,
  onHeadsChange,
  onStructureChange,
  onPendingChange,
  refreshStructureKey = 0,
  ...props
}: Props) {
  const { clubId, token } = props;
  const router = useRouter();
  const [access, setAccess] = useState<{
    clubs: ManagedClub[];
    isAdmin: boolean;
  }>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [tab, setTab] = useState(0);
  const [pending, setPending] = useState(0);

  const handlePending = useCallback(
    (count: number) => {
      setPending(count);
      onPendingChange?.(count);
    },
    [onPendingChange]
  );

  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    setAccess(undefined);
    axios
      .get('/api/v1/clubs/managed/leadership', {
        headers: { authorization: 'Bearer ' + token },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setAccess(data);
          const current = (data?.clubs ?? []).find((c: ManagedClub) => c.id === clubId);
          onAccessLoaded?.(
            data?.clubs ?? [],
            Boolean(data?.isAdmin),
            Boolean(current?.canEdit || data?.isAdmin)
          );
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [token, clubId, attempt, onAccessLoaded]);

  const current = access?.clubs.find((c) => c.id === clubId);
  const canEdit = !!(current?.canEdit || access?.isAdmin);

  return (
    <section id="leadership" className="scroll-mt-24 space-y-4">
      {!embedded && (
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Leadership &amp; Club Structure
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              {clubName} · {collegeName}
            </p>
          </div>
          {access && access.clubs.length > 1 && (
            <select
              aria-label="Switch managed club"
              className="app-input h-9 w-auto max-w-full sm:max-w-52"
              value={clubId}
              onChange={(e) =>
                router.push(
                  '/admin/' + encodeURIComponent(e.target.value) + '#leadership'
                )
              }
            >
              {!current && <option value={clubId}>{clubName}</option>}
              {access.clubs.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </header>
      )}
      {failed ? (
        <div className="app-card flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
          <p className="text-zinc-400">Could not load leadership access permissions.</p>
          <button
            type="button"
            className="app-btn-secondary h-9 px-3 text-xs text-yellow-300"
            onClick={() => retry((x) => x + 1)}
          >
            Retry
          </button>
        </div>
      ) : !access ? (
        <div className="app-card p-5 text-sm text-zinc-400">Loading leadership…</div>
      ) : (
        <>
          {!embedded && (
            <div className="flex gap-4 border-b border-app-border text-xs sm:gap-7 sm:text-sm">
              {['Overview', 'Leadership', 'Club structure'].map((name, i) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={tab === i}
                  onClick={() => setTab(i)}
                  className={
                    'border-b-2 pb-3 font-medium ' +
                    (tab === i
                      ? 'border-yellow-400 text-yellow-300'
                      : 'border-transparent text-zinc-400 hover:text-white')
                  }
                >
                  {name}
                  {i === 2 && pending > 0 && (
                    <span className="ml-1 rounded-full bg-yellow-400/15 px-2 py-0.5 text-yellow-300">
                      {pending}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          {!canEdit && (
            <div className="rounded-xl border border-dashed border-app-border bg-app-surface/60 px-4 py-3 text-sm text-zinc-400">
              Only club heads can change leadership titles and parent/sub-club links.
            </div>
          )}
          <div className="space-y-4">
            <div hidden={!embedded && tab === 2}>
              <ClubHeadsManager
                {...props}
                canEdit={canEdit}
                onHeadsChange={onHeadsChange}
              />
            </div>
            <div hidden={!embedded && tab === 1}>
              <ParentClubManager
                clubId={clubId}
                clubName={clubName}
                collegeName={collegeName}
                token={token}
                canEdit={canEdit}
                onPending={handlePending}
                onStructureChange={onStructureChange}
                refreshKey={refreshStructureKey}
              />
            </div>
          </div>
        </>
      )}
    </section>
  );
}
