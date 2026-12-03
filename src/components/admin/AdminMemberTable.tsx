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
      <div className="relative mb-4">
        <Search className="absolute left-3 top-3.5 h-4 w-4 text-zinc-500" />
        <input
          id="club-member-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by email"
          className="h-11 w-full rounded-xl border border-zinc-700 bg-zinc-950 pl-10 pr-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border border-zinc-800">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Club members, sorted by email</caption>
          <thead className="bg-zinc-900 text-[10px] uppercase tracking-widest text-zinc-400">
            <tr>
              <th scope="col" className="px-4 py-3">
                Member
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {filtered.map((member) => (
              <tr
                key={member.id}
                className="bg-zinc-950/50 hover:bg-zinc-900/70"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {member.profileAvatar ? (
                      <img
                        src={member.profileAvatar}
                        alt=""
                        loading="lazy"
                        className="h-8 w-8 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <Users className="h-8 w-8 rounded-lg bg-zinc-800 p-2 text-zinc-400" />
                    )}
                    <span className="break-all text-zinc-200">
                      {member.email}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onRemove(member.id)}
                    disabled={Boolean(busy)}
                    aria-label={`Remove ${member.email} from club`}
                    className="min-h-10 rounded-lg border border-red-400/20 px-3 text-xs text-red-300 hover:bg-red-400/10 disabled:opacity-50"
                  >
                    {busy === `member:${member.id}` ? 'Removing…' : 'Remove'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!filtered.length && (
          <p role="status" className="p-8 text-center text-sm text-zinc-400">
            {query ? 'No members match your search.' : 'No members to show.'}
          </p>
        )}
      </div>
      <p className="mt-3 text-xs text-zinc-500">
        {filtered.length} of {members.length} members
      </p>
    </div>
  );
}
