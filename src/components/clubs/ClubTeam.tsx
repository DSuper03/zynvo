import Link from 'next/link';
import { Crown, Network } from 'lucide-react';
import HeadAvatar from '@/components/clubs/HeadAvatar';

export type PublicClubHead = {
  id: string;
  name: string | null;
  profileAvatar: string | null;
  title: string;
  isFounder: boolean;
};
export type ClubLinkCard = { id: string; name: string; profilePicUrl?: string | null };

/** Club heads with their titles, the parent club and sub-clubs, on a public club page. */
export default function ClubTeam({
  heads,
  parentClub,
  subClubs,
}: {
  heads: PublicClubHead[];
  parentClub: ClubLinkCard | null;
  subClubs: ClubLinkCard[];
}) {
  if (!heads.length && !parentClub && !subClubs.length) return null;
  return (
    <div className="bg-gray-900/30 backdrop-blur-sm rounded-xl p-4 border border-gray-800/50 space-y-4">
      {parentClub && (
        <Link
          href={`/clubs/${parentClub.id}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-3 py-1 text-xs text-yellow-300 hover:bg-yellow-400/20"
        >
          <Network className="w-3.5 h-3.5" /> Part of {parentClub.name}
        </Link>
      )}

      {heads.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-yellow-400 uppercase tracking-wide mb-3">Club heads</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {heads.map((h) => (
              <li key={h.id} className="flex items-center gap-3 min-w-0">
                <HeadAvatar name={h.name} src={h.profileAvatar} size={40} />
                <div className="min-w-0">
                  <p className="text-sm text-white truncate flex items-center gap-1">
                    {h.name ?? 'ZynvoSocial user'}
                    {h.isFounder && <Crown className="w-3.5 h-3.5 text-yellow-400 shrink-0" aria-label="Founder" />}
                  </p>
                  <p className="text-xs text-yellow-300/80 truncate">{h.title}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {subClubs.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-yellow-400 uppercase tracking-wide mb-2">Sub-clubs</h3>
          <div className="flex flex-wrap gap-2">
            {subClubs.map((s) => (
              <Link
                key={s.id}
                href={`/clubs/${s.id}`}
                className="rounded-lg border border-gray-700 bg-gray-800/40 px-3 py-1.5 text-sm text-gray-200 hover:border-yellow-400/40 hover:text-yellow-300"
              >
                {s.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
