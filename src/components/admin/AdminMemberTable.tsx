'use client';
import { useState } from 'react';
import { Search, Users } from 'lucide-react';

type Member = { id: string; email: string; profileAvatar?: string | null };
export default function AdminMemberTable({
  members,
  busy,
  onRemove,
}: {
  members: Member[];
  busy: string | null;
  onRemove: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const filtered = members
    .filter((member) =>
      member.email.toLowerCase().includes(query.trim().toLowerCase())
    )
    .slice()
    .sort((a, b) => a.email.localeCompare(b.email));
  return (
    <div>
      <label
        htmlFor="club-member-search"
        className="mb-2 block text-xs font-medium text-zinc-400"
      >
        Find a member
      </label>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        <input
          id="club-member-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search members by email"
          className="app-input h-10 bg-app-bg pl-10"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border border-app-border">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Club members, sorted by email</caption>
          <thead className="bg-app-raised/60 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            <tr>
              <th scope="col" className="px-4 py-2.5">
                Member
              </th>
              <th scope="col" className="px-4 py-2.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-app-border">
            {filtered.map((member) => (
              <tr
                key={member.id}
                className="bg-app-bg/40 transition-colors hover:bg-app-raised/50"
              >
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    {member.profileAvatar ? (
                      <img
                        src={member.profileAvatar}
                        alt=""
                        loading="lazy"
                        className="h-8 w-8 shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <Users className="h-8 w-8 shrink-0 rounded-full bg-app-raised p-2 text-zinc-400" />
                    )}
                    <span className="break-all text-zinc-200">
                      {member.email}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => onRemove(member.id)}
                    disabled={Boolean(busy)}
                    aria-label={`Remove ${member.email} from club`}
                    className="inline-flex h-8 items-center rounded-lg border border-red-500/25 bg-red-500/10 px-3 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                  >
                    {busy === `member:${member.id}` ? 'Removing…' : 'Remove'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && (
          <p role="status" className="p-8 text-center text-sm text-zinc-500">
            {query ? 'No members match your search.' : 'No members to show.'}
          </p>
        )}
      </div>
      <p className="mt-2.5 text-xs text-zinc-500">
        Showing {filtered.length} of {members.length} members
      </p>
    </div>
  );
}
