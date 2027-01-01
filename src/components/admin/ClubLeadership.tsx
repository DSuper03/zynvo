'use client';

import axios from 'axios';
import { useEffect, useState, type ComponentProps } from 'react';
import { useRouter } from 'next/navigation';
import ClubHeadsManager from './ClubHeadsManager';
import ParentClubManager from './ParentClubManager';

type ManagedClub = { id: string; name: string; canEdit: boolean };
type Props = Omit<ComponentProps<typeof ClubHeadsManager>, 'canEdit'> & {
  clubName: string;
  collegeName: string;
};

export default function ClubLeadership({
  clubName,
  collegeName,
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
        if (!controller.signal.aborted) setAccess(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [token, clubId, attempt]);
  const current = access?.clubs.find((c) => c.id === clubId);
  const canEdit = !!(current?.canEdit || access?.isAdmin);
  return (
    <section id="leadership" className="scroll-mt-24 space-y-4">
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
            className="max-w-full rounded-xl border border-zinc-700 bg-zinc-900 p-2 text-sm sm:max-w-52"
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
      {failed ? (
        <button className="text-yellow-300" onClick={() => retry((x) => x + 1)}>
          Could not load access. Retry
        </button>
      ) : !access ? (
        <p>Loading leadership…</p>
      ) : (
        <>
          <div className="flex gap-4 border-b border-zinc-800 text-xs sm:gap-7 sm:text-sm">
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
          {!canEdit && (
            <p className="text-sm text-zinc-400">
              Only club heads can change leadership and club links.
            </p>
          )}
          <div hidden={tab === 2}>
            <ClubHeadsManager {...props} canEdit={canEdit} />
          </div>
          <div hidden={tab === 1}>
            <ParentClubManager
              clubId={clubId}
              clubName={clubName}
              collegeName={collegeName}
              token={token}
              canEdit={canEdit}
              onPending={setPending}
            />
          </div>
        </>
      )}
    </section>
  );
}
