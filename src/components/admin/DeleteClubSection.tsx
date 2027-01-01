'use client';

import axios from 'axios';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { checkClubRole } from '@/hooks/useClubRole';
import { notifyDataChanged } from '@/lib/dataEvents';

interface Props {
  clubId: string;
  clubName: string;
  token: string;
}

const norm = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * Danger zone: delete the club. Shown to the club head only (the server
 * enforces the same rule and re-checks the typed name).
 */
export default function DeleteClubSection({ clubId, clubName, token }: Props) {
  const router = useRouter();
  const [isHead, setIsHead] = useState(false);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);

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

  if (!isHead) return null;

  const matches = norm(typed) === norm(clubName) && typed.trim().length > 0;

  const deleteClub = async () => {
    if (!matches || deleting) return;
    setDeleting(true);
    try {
      await axios.post(
        `/api/v1/clubs/${clubId}/delete`,
        { confirmName: typed },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success(`${clubName} was deleted`);
      notifyDataChanged('club');
      router.push('/clubs');
    } catch (err: any) {
      const status = err?.response?.status;
      toast.error(
        status === 404
          ? 'Deleting clubs isn’t available yet.'
          : err?.response?.data?.msg ?? 'Could not delete the club'
      );
      setDeleting(false);
    }
  };

  return (
    <div className="rounded-xl border border-red-500/30 bg-red-950/15 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-red-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Delete club
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-red-200/70">
            Permanently removes events (with registrations, teams and schedules), announcements,
            posts, core team and invites. Members keep their Zynvo accounts. This can&apos;t be undone.
          </p>
        </div>
        {!open && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete club
          </button>
        )}
      </div>

      {open && (
        <div className="mt-4 space-y-3 border-t border-red-500/20 pt-3">
          <label htmlFor="confirm-club-name" className="block text-xs text-red-200">
            Type <span className="font-semibold text-white">{clubName}</span> to confirm
          </label>
          <input
            id="confirm-club-name"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            className="h-10 w-full rounded-lg border border-red-500/35 bg-app-bg px-3 text-sm text-white placeholder:text-zinc-500 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-500/25"
            placeholder={clubName}
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={deleteClub}
              disabled={!matches || deleting}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3.5 text-xs font-semibold text-white hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
              {deleting ? 'Deleting…' : 'Delete forever'}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setTyped('');
              }}
              disabled={deleting}
              className="app-btn-ghost h-9 px-3 text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
