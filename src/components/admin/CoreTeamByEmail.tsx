'use client';

import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { UserPlus, X, Loader2 } from 'lucide-react';
import MemberSelect from '@/components/MemberSelect';

type AddStatus = 'added' | 'already_member' | 'invited' | 'already_invited' | 'not_found' | 'team_full' | 'invalid';

type AddResult = { email: string; status: AddStatus };
type PendingInvite = { id: string; email: string; expiresAt: string };

const MAX_EMAILS = 20;

const STATUS_STYLE: Record<AddStatus, { label: string; className: string }> = {
  added: { label: 'Added', className: 'bg-green-500/15 text-green-300 border-green-500/40' },
  already_member: { label: 'Already on core team', className: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/40' },
  invited: { label: 'Invitation sent', className: 'bg-green-500/15 text-green-300 border-green-500/40' },
  already_invited: { label: 'Invitation already pending', className: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/40' },
  not_found: { label: 'Not on Zynvo yet', className: 'bg-orange-500/15 text-orange-300 border-orange-500/40' },
  team_full: { label: 'Core team full', className: 'bg-orange-500/15 text-orange-300 border-orange-500/40' },
  invalid: { label: 'Invalid email', className: 'bg-red-500/15 text-red-300 border-red-500/40' },
};

/** Splits on commas / newlines / semicolons; trims, lowercases and dedupes. */
const splitEmails = (raw: string): string[] => [
  ...new Set(
    raw
      .split(/[,\n\r;]+/)
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  ),
];

interface Props {
  clubId: string;
  token: string;
  /** Called after core members change so the parent can refetch the club. */
  onChanged?: () => void;
  /** Called whenever the pending invite count updates. */
  onInvitesChange?: (count: number) => void;
}

/**
 * Adds existing users and emails invitations to people without an account.
 * Renders nothing unless the caller is the club head (the server
 * answers 403 otherwise; the same check guards the add endpoint).
 */
export default function CoreTeamByEmail({ clubId, token, onChanged, onInvitesChange }: Props) {
  const [isHead, setIsHead] = useState(false);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  // People chosen from search (already on Zynvo).
  const [picked, setPicked] = useState<{ email: string; name?: string }[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<AddResult[] | null>(null);
  const [invites, setInvites] = useState<PendingInvite[]>([]);
  // The parent passes a new function each render; a ref keeps checkHead stable.
  const onChangedRef = useRef(onChanged);
  onChangedRef.current = onChanged;

  const onInvitesChangeRef = useRef(onInvitesChange);
  onInvitesChangeRef.current = onInvitesChange;

  // Head check. The same call settles invites left from the old invite flow
  // (people with an account are added), so refresh the slots if any were.
  const checkHead = useCallback(async () => {
    if (!clubId || !token) return;
    try {
      const res = await axios.get<{ added?: number; invites?: PendingInvite[] }>(`/api/v1/clubs/${clubId}/core-invites`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const list = res.data?.invites ?? [];
      setIsHead(true);
      setInvites(list);
      onInvitesChangeRef.current?.(list.length);
      if ((res.data?.added ?? 0) > 0) onChangedRef.current?.();
    } catch {
      // 403 = not the head. Stay hidden.
      setIsHead(false);
      onInvitesChangeRef.current?.(0);
    }
  }, [clubId, token]);

  useEffect(() => {
    checkHead();
  }, [checkHead]);

  // Signed-in SearchUser matches name or email and returns email.
  const searchPeople = useCallback(async (query: string): Promise<any[]> => {
    if (!token || !query.trim()) return [];
    try {
      const res = await fetch(`/api/v1/user/SearchUser?name=${encodeURIComponent(query.trim())}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      if (!res.ok) return [];
      const data = (await res.json()) as { users?: unknown };
      return Array.isArray(data?.users) ? data.users : [];
    } catch {
      return [];
    }
  }, [token]);

  if (!isHead) return null;

  const emails = [...new Set([...picked.map((p) => p.email.toLowerCase()), ...splitEmails(input)])];
  const tooMany = emails.length > MAX_EMAILS;

  const submit = async () => {
    if (emails.length === 0 || tooMany) return;
    setSubmitting(true);
    try {
      const res = await axios.post<{ results: AddResult[] }>(
        `/api/v1/clubs/${clubId}/core-members/by-email`,
        { emails },
        { headers: { authorization: `Bearer ${token}` } }
      );
      const list = res.data.results ?? [];
      setResults(list);
      setInput('');
      setPicked([]);
      const added = list.filter((r) => r.status === 'added').length;
      const invited = list.filter((r) => r.status === 'invited').length;
      if (added > 0) {
        toast.success(`${added} ${added === 1 ? 'person' : 'people'} added to the core team`);
      }
      if (invited > 0) toast.success(`${invited} ${invited === 1 ? 'invitation' : 'invitations'} sent`);
      if (added > 0 || invited > 0) {
        onChanged?.();
        await checkHead();
      }
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 429) toast.error('Too many requests — try again in a minute');
      else toast.error(err?.response?.data?.msg ?? 'Could not add core members');
    } finally {
      setSubmitting(false);
    }
  };

  const revokeInvite = async (invite: PendingInvite) => {
    try {
      await axios.delete(`/api/v1/clubs/${clubId}/core-invites/${invite.id}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      const next = invites.filter((item) => item.id !== invite.id);
      setInvites(next);
      onInvitesChangeRef.current?.(next.length);
      toast.success(`Invitation to ${invite.email} cancelled`);
      onChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.msg ?? 'Could not cancel invitation');
    }
  };

  return (
    <div className="space-y-4">
      {invites.length > 0 && !open && (
        <div className="space-y-2 rounded-xl border border-yellow-400/25 bg-yellow-400/5 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-yellow-300/90">
            Pending invitations ({invites.length})
          </p>
          <ul className="space-y-2">
            {invites.map((invite) => (
              <li key={invite.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="min-w-0 break-all text-zinc-100">
                  {invite.email}
                  <span className="block text-xs text-zinc-400">
                    Expires {new Date(invite.expiresAt).toLocaleDateString()}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => revokeInvite(invite)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-500/25 bg-red-500/10 px-2.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
                >
                  <X className="h-3 w-3" /> Revoke
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!open ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setResults(null);
          }}
          className="app-btn-secondary h-9 px-3.5 text-xs"
        >
          <UserPlus className="h-3.5 w-3.5 text-yellow-400" />
          Invite or add by email
        </button>
      ) : (
        <div className="space-y-3 rounded-xl border border-app-border bg-app-bg/70 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-zinc-100">Invite or add core members</h3>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setResults(null);
              }}
              className="rounded-md p-1 text-zinc-400 hover:bg-app-raised hover:text-zinc-100"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-xs leading-relaxed text-zinc-400">
            Anyone with a Zynvo account joins right away and gets a notification. Other email
            addresses receive an invitation that reserves one of the 3 core-team seats for 30 days.
          </p>
          <div className="space-y-2">
            <label className="block text-xs font-medium text-zinc-400">Search people on Zynvo</label>
            <MemberSelect
              members={[]}
              value=""
              placeholder="Search by name or email"
              onSearch={searchPeople}
              allowCustomEmail
              onChange={(email) => {
                if (!email) return;
                setPicked((prev) =>
                  prev.some((p) => p.email.toLowerCase() === email.toLowerCase())
                    ? prev
                    : [...prev, { email }]
                );
              }}
            />
            {picked.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {picked.map((p) => (
                  <span
                    key={p.email}
                    className="inline-flex items-center gap-1 rounded-full border border-yellow-400/35 bg-yellow-400/10 py-1 pl-3 pr-1 text-xs text-yellow-200"
                  >
                    <span className="break-all">{p.email}</span>
                    <button
                      type="button"
                      onClick={() => setPicked((prev) => prev.filter((x) => x.email !== p.email))}
                      className="rounded-full p-0.5 hover:bg-yellow-400/20"
                      aria-label={`Remove ${p.email}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div>
            <label htmlFor="core-invite-emails" className="mb-1.5 block text-xs font-medium text-zinc-400">
              Or paste emails (comma or new line separated)
            </label>
            <textarea
              id="core-invite-emails"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={3}
              placeholder={'alex@college.edu\nsam@college.edu'}
              className="w-full rounded-lg border border-app-border bg-app-surface p-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-yellow-400/60 focus:outline-none focus:ring-2 focus:ring-yellow-400/20"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`text-xs ${tooMany ? 'text-red-400' : 'text-zinc-500'}`}>
              {emails.length} {emails.length === 1 ? 'person' : 'people'}
              {tooMany ? ` — max ${MAX_EMAILS}` : ''}
            </span>
            <button
              type="button"
              onClick={submit}
              disabled={submitting || emails.length === 0 || tooMany}
              className="app-btn-primary h-9 px-4 text-xs"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Send &amp; add
            </button>
          </div>

          {results && (
            <ul className="space-y-1.5 border-t border-app-border pt-3">
              {results.map((r) => {
                const style = STATUS_STYLE[r.status] ?? STATUS_STYLE.invalid;
                return (
                  <li key={r.email} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="break-all text-zinc-200">{r.email}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${style.className}`}>
                      {style.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {invites.length > 0 && (
            <div className="space-y-2 border-t border-app-border pt-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Pending invitations</h4>
              <ul className="space-y-2">
                {invites.map((invite) => (
                  <li key={invite.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="break-all text-zinc-200">
                      {invite.email}
                      <span className="block text-xs text-zinc-500">
                        Expires {new Date(invite.expiresAt).toLocaleDateString()}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => revokeInvite(invite)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-500/25 bg-red-500/10 px-2.5 text-xs font-medium text-red-300 hover:bg-red-500/20"
                    >
                      <X className="h-3 w-3" /> Cancel
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
