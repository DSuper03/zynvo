'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import EventBadgeCard from '@/components/ticket';
import { ticketLock } from '@/lib/ticketAccess';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import CampusPageHeader from '@/components/CampusPageHeader';
import { TicketSkeleton } from '@/components/feedback';

const formatTicketDate = (value: Date | string) =>
  new Date(value).toLocaleString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
import { AlertCircle, CheckCircle, Download, Eye, Share2 } from 'lucide-react';

type EventData = {
  eventName: string;
  clubName: string;
  collegeName: string;
  startDate: Date;
  profilePic: string;
  status?: 'upcoming' | 'active' | 'past';
  approvalStatus?: string | null;
  paymentStatus?: string | null;
};

export default function Page() {
  const params = useParams();
  const rawId = (params as Record<string, string | string[]>).id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  const [data, setData] = useState<EventData | null>(null);
  const [userData, setUserData] = useState<{ name: string | null; collegeName: string | null } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'active' | 'past'>('all');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const badgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);

    async function call() {
      try {
        const res = await axios.get<{ data: EventData }>(
          `/api/v1/events/event-details?id=${id}`
        );
        if (res.data?.data) {
          const eventData = res.data.data;
          const start = new Date(eventData.startDate);
          const status: EventData['status'] =
            start.getTime() > Date.now()
              ? 'upcoming'
              : Math.abs(start.getTime() - Date.now()) < 1000 * 60 * 60 * 12
              ? 'active'
              : 'past';
          setData({ ...eventData, startDate: start, status });
        }
        
        // Fetch user details if logged in
        const token = localStorage.getItem('token');
        if (token) {
          try {
            const userRes = await axios.get(
              `/api/v1/user/getProfileSummary`,
              { headers: { authorization: `Bearer ${token}` } }
            );
            if (userRes.data?.user) {
              setUserData({
                name: userRes.data.user.name,
                collegeName: userRes.data.user.collegeName
              });
            }
          } catch (e) {
            console.error('Failed to fetch user details', e);
          }
        }
      } catch (err) {
        setError('Unable to load ticket. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    call();
  }, [id]);

  const handleDownload = async () => {
    if (badgeRef.current) {
      const htmlToImage = await import('html-to-image');
      const dataUrl = await htmlToImage.toPng(badgeRef.current, {
        cacheBust: true,
        skipFonts: false,
      });
      const link = document.createElement('a');
      link.download = `${data?.eventName || 'event-badge'}.png`;
      link.href = dataUrl;
      link.click();
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    }
  };

  const handleShare = () => {
    const shareUrl = `${typeof window !== 'undefined' ? window.location.href : ''}`;
    if (navigator.share) {
      navigator
        .share({
          title: data?.eventName || 'Zynvo Ticket',
          text: 'Your ticket is ready. Scan the QR to check in.',
          url: shareUrl,
        })
        .catch(() => null);
    } else {
      navigator.clipboard
        ?.writeText(shareUrl)
        .then(() => toast.success('Ticket link copied'))
        .catch(() => toast.error('Could not copy the link'));
    }
  };

  const filteredVisible = useMemo(() => {
    if (!data) return null;
    const matchesSearch =
      !search ||
      data.eventName.toLowerCase().includes(search.toLowerCase()) ||
      data.clubName.toLowerCase().includes(search.toLowerCase()) ||
      data.collegeName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || data.status === statusFilter;
    return matchesSearch && matchesStatus ? data : null;
  }, [data, search, statusFilter]);

  // event-details always sends approvalStatus, so a missing value stays locked.
  const lock = data ? ticketLock(data.approvalStatus ?? null, data.paymentStatus) : null;
  const qrCodeImage = lock
    ? undefined
    : `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=https://www.zynvosocial.com/verify-event/${id}`;

  const renderStatusPill =(status?: EventData['status']) => {
    if (!status) return null;
    const map = {
      upcoming: 'bg-yellow-400/10 text-yellow-300',
      active: 'bg-emerald-500/10 text-emerald-300',
      past: 'bg-app-raised text-zinc-400',
    };
    const label = status.charAt(0).toUpperCase() + status.slice(1);
    return <span className={`inline-flex h-7 items-center rounded-md px-2.5 text-xs font-medium ${map[status]}`}>{label}</span>;
  };

  return (
    <div className="text-white">
      <CampusPageHeader
        eyebrow="Ticket center"
        title="Your ticket"
        description="Show the QR code at check-in, or save the pass to your device."
        actions={
          <>
            {renderStatusPill(data?.status)}
            <Button
              variant="outline"
              className="h-10 rounded-lg border-app-border bg-app-surface text-zinc-200 hover:bg-app-raised hover:text-white"
              onClick={() => setPreviewOpen((p) => !p)}
            >
              <Eye className="h-4 w-4" />
              Quick preview
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="col-span-2">
            <label htmlFor="ticket-search" className="text-sm font-medium text-zinc-300">Search</label>
            <input
              value={search}
              id="ticket-search"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event, club, or college"
              className="app-input mt-2"
            />
          </div>
          <div>
            <label htmlFor="ticket-status" className="text-sm font-medium text-zinc-300">Status</label>
            <select
              value={statusFilter}
              id="ticket-status"
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="app-input mt-2"
            >
              <option value="all">All</option>
              <option value="upcoming">Upcoming</option>
              <option value="active">Active</option>
              <option value="past">Past</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="app-card p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="app-section-title">Preview</h2>
              </div>
              {downloaded ? (
                <span className="flex items-center gap-2 text-green-400 text-sm">
                  <CheckCircle className="h-4 w-4" /> Saved
                </span>
              ) : null}
            </div>

            <div
              className="rounded-xl border border-app-border bg-app-bg p-4 sm:p-6"
              aria-live="polite"
              aria-busy={loading}
            >
              {loading && (
                <TicketSkeleton />
              )}
              {error && (
                <div className="flex items-center gap-3 text-red-300 bg-red-500/10 border border-red-500/30 px-4 py-3 rounded-xl">
                  <AlertCircle className="h-5 w-5" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
              {!loading && !error && filteredVisible && (
                <div ref={badgeRef} className="flex justify-center">
                  <EventBadgeCard
                    eventName={filteredVisible.eventName || 'Tech Fest'}
                    eventTimings={
                      filteredVisible.startDate
                        ? formatTicketDate(filteredVisible.startDate)
                        : 'Date to be announced'
                    }
                    collegeName={filteredVisible.collegeName || 'Campus'}
                    clubName={filteredVisible.clubName || 'Club'}
                    profileImage={filteredVisible.profilePic || 'https://i.pravatar.cc/300'}
                    qrCodeImage={qrCodeImage}
                    status={filteredVisible.status}
                    attendeeName={userData?.name || undefined}
                    attendeeCollege={userData?.collegeName || undefined}
                  />
                </div>
              )}
              {!loading && !error && filteredVisible && lock && (
                <div
                  aria-live="polite"
                  className={`mt-4 rounded-xl border px-4 py-3 text-center ${
                    lock.tone === 'rejected'
                      ? 'border-red-500/30 bg-red-500/10 text-red-300'
                      : 'border-yellow-500/30 bg-yellow-500/10 text-yellow-200'
                  }`}
                >
                  <p className="text-sm font-semibold">{lock.title}</p>
                  <p className="mt-1 text-xs opacity-80">{lock.message}</p>
                </div>
              )}
              {!loading && !error && !filteredVisible && (
                <div className="py-6 text-center text-sm text-zinc-400">No ticket matches your search or filter.</div>
              )}
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                className="h-11 rounded-lg bg-yellow-400 font-semibold text-black hover:bg-yellow-300"
                onClick={handleDownload}
                disabled={!filteredVisible || loading || !!lock}
              >
                <Download className="h-4 w-4" />
                Download ticket
              </Button>
              <Button
                variant="outline"
                className="h-11 rounded-lg border-app-border bg-app-surface text-zinc-200 hover:bg-app-raised hover:text-white"
                onClick={handleShare}
                disabled={!filteredVisible || loading || !!lock}
              >
                <Share2 className="h-4 w-4" />
                Share ticket
              </Button>
            </div>

            <p className="mt-3 text-xs text-zinc-500">
              Tip: QR is optimized for mobile entry. Keep brightness high at check-in.
            </p>
          </div>

          <div className="space-y-4">
            <div className="app-card p-5">
              <h3 className="app-section-title">Ticket details</h3>
              <ul className="mt-4 divide-y divide-app-border text-sm text-zinc-200">
                <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="text-zinc-500">Event</span>
                  <span className="text-right font-medium text-zinc-100">{data?.eventName || (loading ? <span className="inline-block h-4 w-28 animate-pulse rounded bg-zinc-800 align-middle" /> : '—')}</span>
                </li>
                <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="text-zinc-500">Date & time</span>
                  <span className="text-right font-medium text-zinc-100">
                    {data?.startDate ? formatTicketDate(data.startDate) : '—'}
                  </span>
                </li>
                <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="text-zinc-500">College</span>
                  <span className="text-right font-medium text-zinc-100">{data?.collegeName || '—'}</span>
                </li>
                <li className="flex items-start justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="text-zinc-500">Club</span>
                  <span className="text-right font-medium text-zinc-100">{data?.clubName || '—'}</span>
                </li>
              </ul>
            </div>

            <div className="app-card p-5">
              <h3 className="app-section-title">Actions</h3>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <button
                  className="app-btn-secondary h-11"
                  onClick={() => setPreviewOpen(true)}
                >
                  Quick view
                </button>
                <button
                  className="app-btn-secondary h-11"
                  onClick={handleShare}
                >
                  Share link
                </button>
                <button
                  className="app-btn-secondary h-11"
                  onClick={handleDownload}
                  disabled={!filteredVisible || loading || !!lock}
                >
                  Save to device
                </button>
                <button
                  className="app-btn-secondary h-11"
                  onClick={() => window.location.reload()}
                >
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {previewOpen && filteredVisible && (
        <div
          className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="app-card relative w-full max-w-xl p-6 shadow-2xl">
            <button
              onClick={() => setPreviewOpen(false)}
              className="absolute right-3 top-3 rounded-md p-1.5 text-zinc-400 hover:bg-app-raised hover:text-white"
              aria-label="Close preview"
            >
              ✕
            </button>
            <div className="flex flex-col items-center gap-4">
              <EventBadgeCard
                eventName={filteredVisible.eventName}
                eventTimings={
                  filteredVisible.startDate
                    ? formatTicketDate(filteredVisible.startDate)
                    : 'Date to be announced'
                }
                collegeName={filteredVisible.collegeName}
                clubName={filteredVisible.clubName}
                profileImage={filteredVisible.profilePic}
                qrCodeImage={qrCodeImage}
                status={filteredVisible.status}
                attendeeName={userData?.name || undefined}
                attendeeCollege={userData?.collegeName || undefined}
              />
              <div className="flex flex-wrap gap-3 w-full">
                <Button
                  className="rounded-lg bg-yellow-400 font-semibold text-black hover:bg-yellow-300"
                  onClick={handleDownload}
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
                <Button
                  variant="outline"
                  className="rounded-lg border-app-border bg-app-surface text-zinc-200 hover:bg-app-raised hover:text-white"
                  onClick={handleShare}
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </Button>
                <Button variant="ghost" className="ml-auto rounded-lg text-zinc-400 hover:bg-app-raised hover:text-white" onClick={() => setPreviewOpen(false)}>
                  Close
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
