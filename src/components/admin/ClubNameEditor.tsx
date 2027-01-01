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
    <div className="rounded-xl border border-app-border bg-app-bg/70 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-100">Club name</h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            Appears on your club page, events, and posts.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="app-btn-secondary h-8 px-3 text-xs"
          >
            <Pencil className="h-3.5 w-3.5" /> Edit name
          </button>
        )}
      </div>
      {editing ? (
        <div className="mt-3 space-y-3">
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
              if (event.key === 'Escape') {
                setName(clubName);
                setEditing(false);
              }
            }}
            className="app-input h-10 bg-app-surface"
            placeholder="Enter your club name"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void save()}
              disabled={
                saving || name.trim().length < 2 || name.trim() === clubName
              }
              className="app-btn-primary h-9 px-3.5 text-xs"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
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
              className="app-btn-ghost h-9 px-3 text-xs"
            >
              <X className="h-3.5 w-3.5" /> Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-2 break-words text-base font-semibold text-white">{clubName}</p>
      )}
    </div>
  );
}
