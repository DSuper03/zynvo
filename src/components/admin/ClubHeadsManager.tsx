'use client';

import axios from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Check, Crown, Loader2, Pencil, UserPlus, X } from 'lucide-react';
import MemberSelect from '@/components/MemberSelect';
import HeadAvatar from '@/components/clubs/HeadAvatar';

export type ClubHead = {
  id: string;
  userId: string;
  name: string | null;
  profileAvatar: string | null;
  title: string;
  isFounder: boolean;
};

type TeamResponse = { heads: ClubHead[]; maxHeads: number; usedSeats?:number };

/** Common titles; clubs can type their own. */
const TITLE_SUGGESTIONS = ['Club Head', 'President', 'Joint Head', 'Co-Head', 'General Secretary', 'Tech Head', 'Creative Head', 'Proof Head'];

const errorMsg = (err: any, fallback: string): string => err?.response?.data?.msg ?? err?.response?.data?.message ?? fallback;

/**
 * Up to three club heads, each with a title the club chooses. Any head can add,
 * retitle or remove another head; the founder's seat changes only through
 * ownership transfer.
 */
export default function ClubHeadsManager({
  clubId,
  token,
  canEdit,
  members,
  onSearch,
  onHeadsChange,
}: {
  clubId: string;
  token: string;
  canEdit: boolean;
  members: any[];
  onSearch: (query: string) => Promise<any[]>;
  onHeadsChange?: (heads: ClubHead[], usedSeats: number, maxHeads: number) => void;
}) {
  const [adding,setAdding] = useState(false);
  const [heads, setHeads] = useState<ClubHead[]>([]);
  const [usedSeats,setUsedSeats] = useState(0);
  const [maxHeads, setMaxHeads] = useState(3);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('Joint Head');
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);

  const auth = { headers: { authorization: `Bearer ${token}` } };

  const load = useCallback(async () => {
    try {
      const { data } = await axios.get<TeamResponse>(`/api/v1/clubs/${clubId}/team`);
      const nextHeads = data.heads ?? [];
      const nextUsed = data.usedSeats ?? nextHeads.length;
      const nextMax = data.maxHeads ?? 3;
      setHeads(nextHeads);
      setUsedSeats(nextUsed);
      setMaxHeads(nextMax);
      onHeadsChange?.(nextHeads, nextUsed, nextMax);
    } catch {
      toast.error('Could not load club heads');
    } finally {
      setLoading(false);
    }
  }, [clubId, onHeadsChange]);

  useEffect(() => { void load(); }, [load]);

  const run = async (key: string, action: () => Promise<void>) => {
    if (busy) return;
    setBusy(key);
    try { await action(); } finally { setBusy(null); }
  };

  const addHead = () => run('add', async () => {
    try {
      const { data } = await axios.post<{ msg: string }>(`/api/v1/clubs/${clubId}/heads`, { email, title }, auth);
      toast.success(data.msg ?? 'Head added');
      setEmail('');
      setAdding(false);
      await load();
    } catch (err) {
      toast.error(errorMsg(err, 'Could not add head'));
    }
  });

  const saveTitle = () => run(`title:${editing?.id}`, async () => {
    if (!editing) return;
    try {
      await axios.patch(`/api/v1/clubs/${clubId}/heads/${editing.id}`, { title: editing.title }, auth);
      const next = heads.map((h) => (h.id === editing.id ? { ...h, title: editing.title.trim() } : h));
      setHeads(next);
      onHeadsChange?.(next, usedSeats, maxHeads);
      setEditing(null);
      toast.success('Title updated');
    } catch (err) {
      toast.error(errorMsg(err, 'Could not update title'));
    }
  });

  const removeHead = (head: ClubHead) => run(`remove:${head.id}`, async () => {
    if (!window.confirm(`Remove ${head.name ?? 'this person'} as ${head.title}? They stay a club member.`)) return;
    try {
      const { data } = await axios.delete<{ msg: string }>(`/api/v1/clubs/${clubId}/heads/${head.id}`, auth);
      toast.success(data.msg ?? 'Head removed');
      await load();
    } catch (err) {
      toast.error(errorMsg(err, 'Could not remove head'));
    }
  });

  const full = usedSeats >= maxHeads;

  return (
    <section className="app-card p-5 sm:p-6">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 className="app-section-title">Club Heads</h2>
          <span className="inline-flex items-center rounded-full border border-app-border bg-app-raised px-2.5 py-0.5 text-xs font-medium tabular-nums text-zinc-300">
            {usedSeats} / {maxHeads}
          </span>
        </div>
        {canEdit && !full && !loading && (
          <button
            type="button"
            aria-expanded={adding}
            onClick={() => setAdding(!adding)}
            className={adding ? 'app-btn-secondary h-9 px-3 text-xs' : 'app-btn-primary h-9 px-3.5 text-xs'}
          >
            {adding ? 'Cancel' : '+ Add head'}
          </button>
        )}
      </div>
      <p className="mb-5 text-sm text-zinc-400">
        Heads share management access, regardless of title. Only the founder can transfer ownership or delete the club.
      </p>

      {loading ? (
        <div className="flex items-center gap-2 py-4 text-sm text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin text-yellow-400" />
          Loading leadership…
        </div>
      ) : (
        <ul className="space-y-2.5">
          {usedSeats > heads.length && (
            <li className="flex items-center gap-2 rounded-xl border border-yellow-400/25 bg-yellow-400/5 px-3.5 py-3 text-sm text-yellow-200">
              <Crown className="h-4 w-4 text-yellow-400" aria-hidden />
              <span>Founder · Reserved seat</span>
            </li>
          )}
          {heads.map((head) => (
            <li
              key={head.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-app-border bg-app-bg/70 p-3.5 transition-colors hover:border-app-border-strong"
            >
              <HeadAvatar name={head.name} src={head.profileAvatar} size={38} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-zinc-100">
                  <span className="truncate">{head.name ?? 'ZynvoSocial user'}</span>
                  {head.isFounder && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-yellow-400/35 bg-yellow-400/10 px-2 py-0.5 text-[11px] font-semibold text-yellow-300">
                      <Crown className="h-3 w-3" aria-hidden />
                      Founder
                    </span>
                  )}
                </div>
                {!canEdit ? (
                  <p className="mt-0.5 text-xs text-zinc-400">{head.title}</p>
                ) : editing?.id === head.id ? (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <input
                      autoFocus
                      list="club-head-titles"
                      maxLength={40}
                      value={editing.title}
                      onChange={(e) => setEditing({ id: head.id, title: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void saveTitle();
                        if (e.key === 'Escape') setEditing(null);
                      }}
                      className="h-9 min-w-[160px] flex-1 rounded-lg border border-yellow-400/50 bg-app-surface px-2.5 text-sm text-zinc-100 outline-none focus:ring-2 focus:ring-yellow-400/25 sm:max-w-[220px]"
                      aria-label="Title"
                    />
                    <button
                      type="button"
                      onClick={() => void saveTitle()}
                      disabled={!!busy || !editing.title.trim()}
                      aria-label="Save title"
                      className="inline-flex h-9 items-center gap-1 rounded-lg bg-yellow-400 px-3 text-xs font-semibold text-black hover:bg-yellow-300 disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      aria-label="Cancel"
                      className="inline-flex h-9 items-center rounded-lg border border-app-border px-2.5 text-xs text-zinc-300 hover:bg-app-raised"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <p className="mt-0.5 text-xs text-zinc-400">{head.title}</p>
                )}
              </div>
              {canEdit && (
                <div className="flex items-center gap-2">
                  {editing?.id !== head.id && (
                    <button
                      type="button"
                      onClick={() => setEditing({ id: head.id, title: head.title })}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-app-border bg-app-surface px-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-app-border-strong hover:text-white"
                      title="Change title"
                    >
                      <Pencil className="h-3 w-3 opacity-75" />
                      Edit title
                    </button>
                  )}
                  {!head.isFounder && (
                    <button
                      type="button"
                      onClick={() => void removeHead(head)}
                      disabled={!!busy}
                      className="inline-flex h-8 items-center rounded-lg border border-red-500/25 bg-red-500/10 px-2.5 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                    >
                      {busy === `remove:${head.id}` ? 'Removing…' : 'Remove'}
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <datalist id="club-head-titles">
        {TITLE_SUGGESTIONS.map((t) => <option key={t} value={t} />)}
      </datalist>

      {!canEdit ? null : full ? (
        <p className="mt-4 text-xs text-zinc-400">
          This club has {maxHeads} heads, the maximum allowed. Remove one to add someone else.
        </p>
      ) : (
        <div hidden={!adding} className="mt-4 space-y-3 rounded-xl border border-app-border bg-app-bg/70 p-4">
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">Add a club head</h3>
            <p className="mt-0.5 text-xs text-zinc-400">
              Choose a registered Zynvo user. They get management access immediately and receive an email and push alert.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-400">Search user or email</label>
              <MemberSelect
                members={members}
                value={email}
                onChange={setEmail}
                onSearch={onSearch}
                allowCustomEmail
                placeholder="Search anyone on ZynvoSocial"
              />
            </div>
            <div>
              <label htmlFor="new-club-head-title" className="mb-1.5 block text-xs font-medium text-zinc-400">
                Leadership title
              </label>
              <input
                id="new-club-head-title"
                list="club-head-titles"
                maxLength={40}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Joint Head"
                className="app-input h-10 bg-app-surface"
                aria-label="Title for the new head"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="text-xs text-zinc-500">Must already have a ZynvoSocial account.</p>
            <button
              type="button"
              onClick={() => void addHead()}
              disabled={!!busy || !email || !title.trim()}
              className="app-btn-primary h-9 px-4 text-xs"
            >
              {busy === 'add' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <UserPlus className="h-3.5 w-3.5" />}
              {busy === 'add' ? 'Adding…' : 'Add head'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
