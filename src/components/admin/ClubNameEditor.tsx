'use client';

import axios from 'axios';
import { useEffect, useState } from 'react';
import { Check, Loader2, Pencil, X } from 'lucide-react';
import { toast } from 'sonner';
import { checkClubRole } from '@/hooks/useClubRole';
import { notifyDataChanged } from '@/lib/dataEvents';

interface Props {
  clubId: string;
  clubName: string;
  token: string;
  onUpdated: (name: string) => void;
}

export default function ClubNameEditor({
  clubId,
  clubName,
  token,
  onUpdated,
}: Props) {
  const [isHead, setIsHead] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(clubName);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token || !clubId) return;
    let cancelled = false;
    checkClubRole(token, clubId).then((role) => {
      if (!cancelled) setIsHead(role.authorized && role.role === 'founder');
    });
    return () => {
      cancelled = true;
    };
  }, [token, clubId]);

  useEffect(() => setName(clubName), [clubName]);
  if (!isHead) return null;

  const save = async () => {
    const nextName = name.replace(/\s+/g, ' ').trim();
    if (nextName.length < 2 || nextName.length > 80 || saving) return;
    setSaving(true);
    try {
      const response = await axios.put(
        `/api/v1/clubs/${clubId}/name`,
        { name: nextName },
        { headers: { authorization: `Bearer ${token}` } }
      );
      const updatedName = response.data.name ?? nextName;
      onUpdated(updatedName);
      notifyDataChanged('club');
      toast.success('Club name updated');
      setEditing(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.msg ?? 'Could not update club name');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mb-6 rounded-xl border border-yellow-400/20 bg-black/30 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-yellow-200">Club name</h3>
          <p className="mt-1 text-sm text-zinc-400">
            This name appears on your club, events, and posts.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-yellow-400/30 px-3 py-2 text-sm font-medium text-yellow-200 hover:bg-yellow-400/10"
          >
            <Pencil className="h-4 w-4" /> Edit name
          </button>
        )}
      </div>
      {editing ? (
        <div className="mt-4 space-y-3">
          <label htmlFor="club-name" className="sr-only">
            New club name
          </label>
          <input
            id="club-name"
            autoFocus
            maxLength={80}
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') void save();
            }}
            className="w-full rounded-lg border border-zinc-700 bg-[#0c0c0e] px-3 py-2.5 text-white outline-none focus:border-yellow-400"
            placeholder="Enter your club name"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void save()}
              disabled={
                saving || name.trim().length < 2 || name.trim() === clubName
              }
              className="inline-flex items-center gap-2 rounded-lg bg-yellow-400 px-4 py-2 font-semibold text-black hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              {saving ? 'Saving…' : 'Save name'}
            </button>
            <button
              type="button"
              onClick={() => {
                setName(clubName);
                setEditing(false);
              }}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-zinc-300 hover:bg-white/5 disabled:opacity-50"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-3 break-words text-lg text-white">{clubName}</p>
      )}
    </section>
  );
}
