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
}: {
  clubId: string;
  token: string;
  canEdit: boolean;
  members: any[];
  onSearch: (query: string) => Promise<any[]>;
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
      setHeads(data.heads ?? []);
      setUsedSeats(data.usedSeats ?? data.heads.length);
      setMaxHeads(data.maxHeads ?? 3);
    } catch {
      toast.error('Could not load club heads');
    } finally {
      setLoading(false);
    }
  }, [clubId]);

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
      setHeads((prev) => prev.map((h) => (h.id === editing.id ? { ...h, title: editing.title.trim() } : h)));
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
    <section className="bg-[#111113] border border-zinc-800 rounded-2xl p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3 mb-1">
        <h2 className="text-xl font-semibold text-yellow-300">Club Heads</h2>
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400">{usedSeats} of {maxHeads}</span>
          {canEdit && !full && !loading && <button type="button" aria-expanded={adding} onClick={()=>setAdding(!adding)}
            className="rounded-lg bg-yellow-400 px-3 py-2 text-sm font-semibold text-black">{adding?'Cancel':'+ Add head'}</button>}
        </div>
      </div>
      <p className="text-sm text-zinc-400 mb-4">
        Heads share management access, regardless of title. Only the founder can transfer ownership or delete the club.
      </p>

      {loading ? (
        <div className="text-sm text-zinc-400"><Loader2 className="w-4 h-4 animate-spin inline mr-2" />Loading…</div>
      ) : (
        <ul className="space-y-3 mb-6">
          {usedSeats>heads.length && <li className="text-sm text-yellow-300">Founder ? Reserved seat</li>}
          {heads.map((head) => (
            <li key={head.id} className="flex items-center gap-3 border border-zinc-800 rounded-xl p-3">
              <HeadAvatar name={head.name} src={head.profileAvatar} />
              <div className="flex-1 min-w-0">
                <div className="text-zinc-100 truncate flex items-center gap-1.5">
                  {head.name ?? 'ZynvoSocial user'}
                  {head.isFounder && <Crown className="w-3.5 h-3.5 text-yellow-400" aria-label="Founder" />}
                </div>
                {!canEdit ? <p className="text-sm text-zinc-400">{head.title}</p> : editing?.id === head.id ? (
                  <div className="flex items-center gap-2 mt-1">
                    <input
                      autoFocus
                      list="club-head-titles"
                      maxLength={40}
                      value={editing.title}
                      onChange={(e) => setEditing({ id: head.id, title: e.target.value })}
                      onKeyDown={(e) => { if (e.key === 'Enter') void saveTitle(); if (e.key === 'Escape') setEditing(null); }}
                      className="bg-black border border-yellow-500/40 text-yellow-300 text-sm rounded-md px-2 py-1 w-full min-w-0"
                      aria-label="Title"
                    />
                    <button onClick={() => void saveTitle()} disabled={!!busy || !editing.title.trim()} aria-label="Save title" className="text-green-400 disabled:opacity-50"><Check className="w-4 h-4" /></button>
                    <button onClick={() => setEditing(null)} aria-label="Cancel" className="text-zinc-400"><X className="w-4 h-4" /></button>
                  </div>
                ) : (
                  <button
                    onClick={() => setEditing({ id: head.id, title: head.title })}
                    className="text-sm text-yellow-300/90 hover:text-yellow-200 inline-flex items-center gap-1"
                    title="Change title"
                  >
                    {head.title}{head.isFounder ? ' · Founder' : ''} <Pencil className="w-3 h-3 opacity-60" />
                  </button>
                )}
              </div>
              {canEdit && !head.isFounder && (
                <button
                  onClick={() => void removeHead(head)}
                  disabled={!!busy}
                  className="text-xs text-red-400 hover:text-red-300 disabled:opacity-60"
                >
                  {busy === `remove:${head.id}` ? 'Removing…' : 'Remove'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <datalist id="club-head-titles">
        {TITLE_SUGGESTIONS.map((t) => <option key={t} value={t} />)}
      </datalist>

      {!canEdit ? null : full ? (
        <p className="text-sm text-zinc-400">This club has {maxHeads} heads, the most allowed. Remove one to add someone else.</p>
      ) : (
        <div hidden={!adding} className="space-y-3 border-t border-yellow-400/20 pt-4">
          <h3 className="text-sm tracking-wide text-yellow-300/80">Add a head</h3>
          <p className="text-xs text-zinc-400">Choose a registered Zynvo user. They get management access immediately and receive an email and notification.</p>
          <MemberSelect members={members} value={email} onChange={setEmail} onSearch={onSearch} allowCustomEmail placeholder="Search anyone on ZynvoSocial" />
          <input
            list="club-head-titles"
            maxLength={40}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title, e.g. Joint Head"
            className="w-full bg-black border border-yellow-500/40 text-yellow-400 p-2 rounded-lg"
            aria-label="Title for the new head"
          />
          <button
            onClick={() => void addHead()}
            disabled={!!busy || !email || !title.trim()}
            className="inline-flex items-center gap-2 bg-yellow-400 text-black px-4 py-2 rounded-lg hover:bg-yellow-300 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {busy === 'add' ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {busy === 'add' ? 'Adding…' : 'Add head'}
          </button>
          <p className="text-xs text-zinc-500">They must already have a ZynvoSocial account. They'll get an email.</p>
        </div>
      )}
    </section>
  );
}
