'use client';

import axios from 'axios';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  ChevronDown,
  Crown,
  ExternalLink,
  Instagram,
  LayoutDashboard,
  Link2,
  Linkedin,
  Loader2,
  Lock,
  Plus,
  Settings,
  Twitter,
  Users,
  X,
} from 'lucide-react';
import AdminMemberTable from '@/components/admin/AdminMemberTable';
import ClubLeadership, {
  type ManagedClub,
  type StructureSummary,
} from '@/components/admin/ClubLeadership';
import type { ClubHead } from '@/components/admin/ClubHeadsManager';
import ClubLogoEditor from '@/components/admin/ClubLogoEditor';
import ClubNameEditor from '@/components/admin/ClubNameEditor';
import CoreTeamByEmail from '@/components/admin/CoreTeamByEmail';
import DeleteClubSection from '@/components/admin/DeleteClubSection';
import ClubLogo from '@/components/ClubLogo';
import EventTab from '@/components/eventTab';
import MemberSelect from '@/components/MemberSelect';
import { checkClubRole, type ClubRole } from '@/hooks/useClubRole';
import { soonestFirst } from '@/lib/clubAdminView';

type TabId = 'overview' | 'leadership' | 'members' | 'events' | 'settings';

type ClubEvent = {
  id: string;
  EventName: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  EventType?: string;
  EventMode?: string;
  Venue?: string;
  link1?: string | null;
  link2?: string | null;
  link3?: string | null;
};

const ROLE_BADGE: Record<'founder' | 'head' | 'core', { label: string; className: string }> = {
  founder: {
    label: 'Founder',
    className: 'border-yellow-400/40 bg-yellow-400/10 text-yellow-300',
  },
  head: {
    label: 'Club Head',
    className: 'border-sky-400/35 bg-sky-400/10 text-sky-300',
  },
  core: {
    label: 'Core Team',
    className: 'border-app-border-strong bg-app-raised text-zinc-300',
  },
};

function parseDateBadge(raw?: string) {
  if (!raw) return null;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return null;
  return {
    month: d.toLocaleString('en-US', { month: 'short' }).toUpperCase(),
    day: String(d.getDate()).padStart(2, '0'),
    label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
  };
}

function isUpcomingEvent(ev: ClubEvent): boolean {
  const raw = ev.endDate || ev.startDate;
  if (!raw) return true;
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return true;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d.getTime() >= today.getTime();
}

const slotEmail = (v: unknown): string =>
  typeof v === 'string' && v.trim() && v.trim().toLowerCase() !== 'none' ? v.trim() : '';

export default function ClubAdminPage() {
  const params = useParams();
  const clubId = String(params.clubId ?? '');
  const router = useRouter();

  const [isClient, setIsClient] = useState(false);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [clubData, setClubData] = useState<any>({});
  const [events, setEvents] = useState<ClubEvent[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  // Role & workspace state
  const [clubRole, setClubRole] = useState<ClubRole | null>(null);
  const [managedClubs, setManagedClubs] = useState<ManagedClub[]>([]);
  const [canEditLeadership, setCanEditLeadership] = useState(false);

  // Live summary state fed by child panels (zero duplicate fetches)
  const [headsSummary, setHeadsSummary] = useState<{
    heads: ClubHead[];
    usedSeats: number;
    maxHeads: number;
  }>({ heads: [], usedSeats: 0, maxHeads: 3 });
  const [structureSummary, setStructureSummary] = useState<StructureSummary>({
    parentClub: null,
    subClubs: [],
    incoming: [],
    outgoing: null,
  });
  const [pendingLinksCount, setPendingLinksCount] = useState(0);
  const [pendingCoreInvites, setPendingCoreInvites] = useState(0);
  const [refreshStructureKey, setRefreshStructureKey] = useState(0);
  const [initialEventId, setInitialEventId] = useState<string | null>(null);

  // Editable club fields
  const [instagram, setInstagramLink] = useState('');
  const [linkedin, setLinkedinLink] = useState('');
  const [twitter, setTwitterLink] = useState('');
  const [coremember1, setCoreMember1] = useState('');
  const [coremember2, setCoreMember2] = useState('');
  const [coremember3, setCoreMember3] = useState('');
  const [wings, setWings] = useState<string[]>([]);
  const [wingDraft, setWingDraft] = useState('');
  const [newOwnerEmail, setNewOwnerEmail] = useState('');

  // Running action key (one at a time)
  const [busy, setBusy] = useState<string | null>(null);
  const runAction = async (key: string, action: () => Promise<void>) => {
    if (busy) return;
    setBusy(key);
    try {
      await action();
    } finally {
      setBusy(null);
    }
  };
  const spinner = (key: string) =>
    busy === key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null;

  useEffect(() => {
    setIsClient(true);
    if (typeof window === 'undefined') return;
    if (window.location.hash === '#leadership') {
      setActiveTab('leadership');
    }
    const tok = localStorage.getItem('token');
    if (!tok || sessionStorage.getItem('activeSession') !== 'true') {
      setLoading(false);
      toast('Login required', {
        id: 'login-required',
        action: {
          label: 'Sign in',
          onClick: () => router.push('/auth/signin'),
        },
      });
      return;
    }
    setToken(tok);
  }, [router]);

  const fetchClubData = useCallback(
    async (silent = false) => {
      if (!clubId || !isClient || !token) return;
      try {
        if (!silent) setLoading(true);
        const res = await axios.get<any>(`/api/v1/clubs/${clubId}`, {
          headers: { authorization: `Bearer ${token}` },
        });
        const club = res.data?.club ?? {};
        setClubData(club);
        setEvents(Array.isArray(club.events) ? club.events : []);
        setCoreMember1(slotEmail(club.coremember1));
        setCoreMember2(slotEmail(club.coremember2));
        setCoreMember3(slotEmail(club.coremember3));
        setInstagramLink(club.instagram ?? '');
        setLinkedinLink(club.linkedin ?? '');
        setTwitterLink(club.twitter ?? '');
        setWings(
          Array.isArray(club.wings)
            ? club.wings.filter((w: unknown): w is string => typeof w === 'string' && w.trim().length > 0)
            : []
        );
      } catch {
        toast.error('Error fetching club data');
      } finally {
        setLoading(false);
      }
    },
    [clubId, isClient, token]
  );

  useEffect(() => {
    if (!isClient || !token || !clubId) return;
    void fetchClubData();
    let cancelled = false;
    void checkClubRole(token, clubId).then((role) => {
      if (!cancelled) setClubRole(role);
    });
    return () => {
      cancelled = true;
    };
  }, [fetchClubData, isClient, token, clubId]);

  const handleAccessLoaded = useCallback(
    (clubs: ManagedClub[], _isAdmin: boolean, canEdit: boolean) => {
      setManagedClubs(clubs);
      setCanEditLeadership(canEdit);
    },
    []
  );

  const handleHeadsChange = useCallback(
    (heads: ClubHead[], usedSeats: number, maxHeads: number) => {
      setHeadsSummary({ heads, usedSeats, maxHeads });
    },
    []
  );

  const handleStructureChange = useCallback((summary: StructureSummary) => {
    setStructureSummary(summary);
  }, []);

  const searchPeople = useCallback(
    async (query: string): Promise<any[]> => {
      if (!token || !query.trim()) return [];
      try {
        const res = await fetch(
          `/api/v1/user/SearchUser?name=${encodeURIComponent(query.trim())}`,
          { headers: { authorization: `Bearer ${token}` } }
        );
        if (!res.ok) return [];
        const data = (await res.json()) as { users?: unknown };
        return Array.isArray(data?.users) ? data.users : [];
      } catch {
        return [];
      }
    },
    [token]
  );

  const updateClubLinks = async () => {
    try {
      const res = await axios.put<any>(
        `/api/v2/admin/updateClubLinks/${clubId}`,
        { instagram, twitter, linkedin },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success(res.data?.msg || 'Social links updated');
    } catch {
      toast.error('Error updating club links');
    }
  };

  const addCoreMembers = async () => {
    try {
      const res = await axios.post<any>(
        `/api/v2/admin/addCoreMembers/${clubId}`,
        { coremember1, coremember2, coremember3 },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success(res.data?.msg || 'Core team saved');
      await fetchClubData(true);
    } catch (err: any) {
      const missing: string[] | undefined = err?.response?.data?.missingMembers;
      toast.error(
        missing?.length
          ? `Not on Zynvo yet: ${missing.join(', ')}`
          : err?.response?.data?.msg ?? 'Error adding core members'
      );
    }
  };

  const removeCoreMember = async (email: string) => {
    try {
      const res = await axios.post<any>(
        `/api/v2/admin/removeCoremembers/${clubId}`,
        { coremember1: email },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success(res.data?.msg || 'Core member removed');
      await fetchClubData(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.msg ?? 'Error removing core member');
    }
  };

  const saveWings = async (nextWings: string[]) => {
    try {
      const res = await axios.put<any>(
        `/api/v2/admin/addWings/${clubId}`,
        { wings: nextWings },
        { headers: { authorization: `Bearer ${token}` } }
      );
      setWings(nextWings);
      setClubData((prev: any) => ({ ...prev, wings: nextWings }));
      toast.success(res.data?.msg || 'Wings updated');
    } catch (err: any) {
      toast.error(err?.response?.data?.msg ?? 'Error updating wings');
    }
  };

  const handleAddWing = async () => {
    const clean = wingDraft.replace(/\s+/g, ' ').trim();
    if (!clean) return;
    if (wings.some((w) => w.toLowerCase() === clean.toLowerCase())) {
      setWingDraft('');
      toast('That wing already exists');
      return;
    }
    setWingDraft('');
    await runAction('wings', () => saveWings([...wings, clean]));
  };

  const handleRemoveWing = async (wing: string) => {
    await runAction(`wing:${wing}`, () => saveWings(wings.filter((w) => w !== wing)));
  };

  const removeMember = async (memberId: string) => {
    try {
      const res = await axios.post<any>(
        `/api/v2/admin/removeMember/${clubId}`,
        { member: memberId },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success(res.data?.msg || 'Member removed');
      await fetchClubData(true);
    } catch {
      toast.error('Error removing member');
    }
  };

  const transferOwnership = async () => {
    if (!newOwnerEmail.trim()) return;
    try {
      const res = await axios.put<any>(
        `/api/v2/admin/transferOwnership/${clubId}`,
        { newOwnerEmail: newOwnerEmail.trim() },
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success(res.data?.msg || 'Ownership transferred');
      setNewOwnerEmail('');
      await fetchClubData(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.msg ?? 'Error transferring ownership');
    }
  };

  const decideLinkRequest = async (id: string, action: 'approve' | 'reject' | 'cancel') => {
    await runAction(`${action}:${id}`, async () => {
      try {
        const { data } = await axios.post<{ msg?: string }>(
          `/api/v1/clubs/link-requests/${id}/${action}`,
          {},
          { headers: { authorization: `Bearer ${token}` } }
        );
        toast.success(data?.msg || 'Request updated');
        setRefreshStructureKey((k) => k + 1);
      } catch (err: any) {
        toast.error(err?.response?.data?.msg ?? 'Could not update the request');
      }
    });
  };

  const members: any[] = Array.isArray(clubData?.members) ? clubData.members : [];
  const filledCoreSlots = [1, 2, 3].filter((n) => slotEmail(clubData[`coremember${n}`])).length;
  const upcomingEvents = useMemo(() => soonestFirst(events.filter(isUpcomingEvent)), [events]);
  const nextEvent = upcomingEvents[0] ?? null;
  const nextEventBadge = parseDateBadge(nextEvent?.startDate);
  const totalPending = pendingLinksCount + pendingCoreInvites;
  const isFounder = clubRole?.authorized && clubRole.role === 'founder';
  const roleBadge = clubRole?.role ? ROLE_BADGE[clubRole.role] : null;

  const tabs: { id: TabId; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'leadership', label: 'Leadership', icon: Crown, badge: pendingLinksCount },
    { id: 'members', label: 'Members', icon: Users, badge: pendingCoreInvites },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const hierarchyLabel = structureSummary.parentClub
    ? `Sub-club of ${structureSummary.parentClub.name}`
    : structureSummary.subClubs.length > 0
      ? `Parent of ${structureSummary.subClubs.length} sub-club${structureSummary.subClubs.length === 1 ? '' : 's'}`
      : structureSummary.outgoing
        ? `Request pending with ${structureSummary.outgoing.parentClub.name}`
        : 'Standalone club';

  const switchTab = (tab: TabId) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const url = tab === 'leadership' ? `#leadership` : window.location.pathname + window.location.search;
      window.history.replaceState(null, '', url);
    }
  };

  if (loading) {
    return (
      <div className="app-theme min-h-screen bg-app-bg px-4 py-8 text-zinc-200 sm:px-8">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex items-center gap-3.5 border-b border-app-border pb-5">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-app-raised" />
            <div className="h-12 w-12 animate-pulse rounded-xl bg-app-raised" />
            <div className="space-y-2">
              <div className="h-5 w-44 animate-pulse rounded bg-app-raised" />
              <div className="h-3.5 w-60 animate-pulse rounded bg-app-raised" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 animate-pulse rounded-xl border border-app-border bg-app-surface" />
            ))}
          </div>
          <div className="h-56 animate-pulse rounded-xl border border-app-border bg-app-surface" />
        </div>
      </div>
    );
  }

  return (
    <div className="app-theme min-h-screen bg-app-bg bg-[radial-gradient(ellipse_at_top,rgba(250,204,21,0.06),transparent_55%)] px-4 py-6 text-zinc-100 sm:px-8 sm:py-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top workspace bar */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-app-border bg-app-surface text-zinc-300 transition-colors hover:border-app-border-strong hover:text-yellow-300"
              title="Go back"
              aria-label="Go back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-yellow-400/30 bg-app-surface">
              <ClubLogo
                src={clubData?.profilePicUrl}
                name={clubData?.name ?? 'Club'}
                fill
                className="object-cover"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-lg font-semibold tracking-tight text-white sm:text-xl">
                  {clubData?.name || 'Club Workspace'}
                </h1>
                {roleBadge && (
                  <span
                    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${roleBadge.className}`}
                  >
                    {roleBadge.label}
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-zinc-400 sm:text-sm">
                {[
                  clubData?.collegeName,
                  `${members.length} members`,
                  headsSummary.usedSeats > 0
                    ? `${headsSummary.usedSeats}/${headsSummary.maxHeads} heads`
                    : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
            {managedClubs.length > 1 && (
              <div className="relative flex-1 sm:flex-initial">
                <select
                  aria-label="Switch managed club"
                  value={clubId}
                  onChange={(e) => {
                    const targetHash = activeTab === 'leadership' ? '#leadership' : '';
                    router.push(`/admin/${encodeURIComponent(e.target.value)}${targetHash}`);
                  }}
                  className="h-9 w-full appearance-none rounded-xl border border-app-border bg-app-surface pl-3 pr-8 text-xs font-medium text-zinc-100 outline-none transition-colors hover:border-app-border-strong focus:border-yellow-400/60 sm:min-w-[170px]"
                >
                  {!managedClubs.some((c) => c.id === clubId) && clubData?.name && (
                    <option value={clubId}>{clubData.name}</option>
                  )}
                  {managedClubs.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              </div>
            )}
            <Link
              href={`/clubs/${clubId}`}
              className="app-btn-secondary h-9 px-3 text-xs"
              title="Open public club page"
            >
              <ExternalLink className="h-3.5 w-3.5 text-yellow-400" />
              <span className="hidden sm:inline">View club</span>
            </Link>
          </div>
        </header>

        {/* Tab navigation */}
        <nav
          role="tablist"
          aria-label="Club admin sections"
          className="scrollbar-hide -mx-4 flex items-center justify-between gap-1 overflow-x-auto border-b border-app-border px-4 sm:mx-0 sm:justify-start sm:gap-2 sm:px-0"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchTab(tab.id)}
                className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-2 pb-3 pt-1 text-xs font-medium transition-colors sm:px-3.5 sm:text-sm ${
                  active
                    ? 'border-yellow-400 text-yellow-300'
                    : 'border-transparent text-zinc-400 hover:text-zinc-100'
                }`}
              >
                <Icon className="hidden h-3.5 w-3.5 sm:inline-block" aria-hidden />
                <span>{tab.label}</span>
                {tab.badge ? (
                  <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-yellow-400/15 px-1.5 text-[10px] font-bold tabular-nums text-yellow-300">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {!clubData?.name ? (
          <div className="app-card p-10 text-center">
            <p className="text-sm font-medium text-zinc-300">
              {token ? 'Could not load this club workspace.' : 'Sign in to manage this club.'}
            </p>
            {!token && (
              <Link href="/auth/signin" className="app-btn-primary mt-4 h-9 px-4 text-xs">
                Sign in
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* OVERVIEW TAB */}
            <div hidden={activeTab !== 'overview'} className="space-y-5">
              {/* KPI strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => switchTab('leadership')}
                  className="app-card-interactive p-4 text-left"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Club Heads
                  </p>
                  <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight text-white">
                    {headsSummary.usedSeats}
                    <span className="text-base font-medium text-zinc-500">
                      {' '}
                      / {headsSummary.maxHeads}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {headsSummary.maxHeads - headsSummary.usedSeats > 0
                      ? `${headsSummary.maxHeads - headsSummary.usedSeats} open seat`
                      : 'All seats filled'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('members')}
                  className="app-card-interactive p-4 text-left"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Members
                  </p>
                  <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight text-white">
                    {members.length}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {filledCoreSlots} of 3 core slots
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab(pendingLinksCount > 0 ? 'leadership' : 'members')}
                  className="app-card-interactive p-4 text-left"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Pending
                  </p>
                  <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight text-white">
                    {totalPending}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {pendingLinksCount} link · {pendingCoreInvites} invite
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('events')}
                  className="app-card-interactive p-4 text-left"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Events
                  </p>
                  <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight text-white">
                    {events.length}
                  </p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {upcomingEvents.length} upcoming
                  </p>
                </button>
              </div>

              {/* Action queue + next event */}
              <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
                <section className="app-card flex flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-zinc-100">
                        Needs your attention
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Pending approvals and invitations across this club.
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        totalPending > 0
                          ? 'border-yellow-400/35 bg-yellow-400/10 text-yellow-300'
                          : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      }`}
                    >
                      {totalPending > 0 ? `${totalPending} open` : 'All caught up'}
                    </span>
                  </div>

                  {totalPending === 0 ? (
                    <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-app-border bg-app-bg/40 p-6 text-center text-xs text-zinc-500">
                      No pending club-link requests or core team invitations right now.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {structureSummary.incoming.map((req) => (
                        <div
                          key={req.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-yellow-400/30 bg-yellow-400/5 p-3.5"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full border border-yellow-400/35 bg-yellow-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-yellow-300">
                                Sub-club request
                              </span>
                              <span className="truncate text-sm font-semibold text-zinc-100">
                                {req.childClub.name}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-zinc-400">
                              {req.requestedBy?.name
                                ? `Requested by ${req.requestedBy.name} · `
                                : ''}
                              Display-only link
                            </p>
                          </div>
                          {canEditLeadership && (
                            <div className="flex shrink-0 gap-2">
                              <button
                                type="button"
                                onClick={() => void decideLinkRequest(req.id, 'approve')}
                                disabled={Boolean(busy)}
                                className="app-btn-primary h-8 px-3 text-xs"
                              >
                                {busy === `approve:${req.id}` ? 'Approving…' : 'Approve'}
                              </button>
                              <button
                                type="button"
                                onClick={() => void decideLinkRequest(req.id, 'reject')}
                                disabled={Boolean(busy)}
                                className="app-btn-secondary h-8 px-3 text-xs"
                              >
                                Decline
                              </button>
                            </div>
                          )}
                        </div>
                      ))}

                      {structureSummary.outgoing && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-400/25 bg-sky-400/5 p-3.5">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-zinc-100">
                              Waiting for{' '}
                              <span className="text-sky-300">
                                {structureSummary.outgoing.parentClub.name}
                              </span>
                            </p>
                            <p className="mt-0.5 text-xs text-zinc-400">
                              Parent club heads received an email &amp; notification.
                            </p>
                          </div>
                          {canEditLeadership && (
                            <button
                              type="button"
                              onClick={() =>
                                void decideLinkRequest(
                                  structureSummary.outgoing!.id,
                                  'cancel'
                                )
                              }
                              disabled={Boolean(busy)}
                              className="app-btn-secondary h-8 px-3 text-xs"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      )}

                      {pendingCoreInvites > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-app-border bg-app-bg/70 p-3.5">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-zinc-100">
                              {pendingCoreInvites} pending core{' '}
                              {pendingCoreInvites === 1 ? 'invitation' : 'invitations'}
                            </p>
                            <p className="mt-0.5 text-xs text-zinc-400">
                              Each invite reserves 1 core seat for 30 days.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => switchTab('members')}
                            className="app-btn-secondary h-8 px-3 text-xs"
                          >
                            Manage →
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </section>

                <section className="app-card flex flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-zinc-100">Next event</h2>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Upcoming highlight &amp; links.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchTab('events')}
                      className="shrink-0 text-xs font-medium text-zinc-400 transition-colors hover:text-yellow-300"
                    >
                      All →
                    </button>
                  </div>

                  {nextEvent ? (
                    <>
                      <div className="flex items-start gap-3 rounded-xl border border-app-border bg-app-bg/70 p-3.5">
                        <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl border border-yellow-400/25 bg-yellow-400/10 text-center leading-tight">
                          {nextEventBadge ? (
                            <>
                              <span className="text-[10px] font-bold tracking-wider text-yellow-300">
                                {nextEventBadge.month}
                              </span>
                              <span className="text-base font-bold tabular-nums text-white">
                                {nextEventBadge.day}
                              </span>
                            </>
                          ) : (
                            <Calendar className="h-4 w-4 text-yellow-300" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-sm font-semibold text-white">
                            {nextEvent.EventName}
                          </h3>
                          <p className="mt-0.5 text-xs text-zinc-400">
                            {[nextEventBadge?.label, nextEvent.Venue || nextEvent.EventMode]
                              .filter(Boolean)
                              .join(' · ') || 'Event details available'}
                          </p>
                          {nextEvent.EventType && (
                            <span className="mt-2 inline-flex rounded-full border border-yellow-400/30 bg-yellow-400/10 px-2 py-0.5 text-[10px] font-semibold text-yellow-200">
                              {nextEvent.EventType}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="mt-auto flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setInitialEventId(nextEvent.id);
                            switchTab('events');
                          }}
                          className="app-btn-primary h-9 px-3.5 text-xs"
                        >
                          <Link2 className="h-3.5 w-3.5" />
                          Edit event links
                        </button>
                        <button
                          type="button"
                          onClick={() => switchTab('events')}
                          className="app-btn-secondary h-9 px-3.5 text-xs"
                        >
                          Manage schedule
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-app-border bg-app-bg/40 p-6 text-center">
                      <Calendar className="mb-2 h-5 w-5 text-zinc-600" />
                      <p className="text-xs text-zinc-400">No upcoming events scheduled.</p>
                      <button
                        type="button"
                        onClick={() => switchTab('events')}
                        className="mt-2 text-xs font-medium text-yellow-300 hover:underline"
                      >
                        View all events →
                      </button>
                    </div>
                  )}
                </section>
              </div>

              {/* Snapshot strip */}
              <section className="app-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-zinc-100">
                      Leadership &amp; hierarchy snapshot
                    </h2>
                    <p className="mt-0.5 text-xs text-zinc-400">{hierarchyLabel}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => switchTab('leadership')}
                    className="app-btn-secondary h-8 px-3 text-xs"
                  >
                    Manage leadership
                  </button>
                </div>
                {headsSummary.heads.length > 0 && (
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {headsSummary.heads.map((h) => (
                      <span
                        key={h.id}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                          h.isFounder
                            ? 'border-yellow-400/35 bg-yellow-400/10 text-yellow-200'
                            : 'border-app-border bg-app-bg text-zinc-200'
                        }`}
                      >
                        {h.isFounder && <Crown className="h-3 w-3 text-yellow-400" />}
                        <span>{h.name ?? 'ZynvoSocial user'}</span>
                        <span className="text-zinc-500">·</span>
                        <span className="text-zinc-400">{h.title}</span>
                      </span>
                    ))}
                  </div>
                )}
              </section>
            </div>

            {/* LEADERSHIP TAB (kept mounted once loaded for live Overview counts) */}
            <div hidden={activeTab !== 'leadership'}>
              <ClubLeadership
                key={clubId}
                embedded
                clubId={clubId}
                clubName={clubData.name}
                collegeName={clubData.collegeName ?? ''}
                token={token}
                members={members}
                onSearch={searchPeople}
                onAccessLoaded={handleAccessLoaded}
                onHeadsChange={handleHeadsChange}
                onStructureChange={handleStructureChange}
                onPendingChange={setPendingLinksCount}
                refreshStructureKey={refreshStructureKey}
              />
            </div>

            {/* MEMBERS TAB (kept mounted so pending core invite badge stays live) */}
            <div hidden={activeTab !== 'members'} className="space-y-5">
              {/* Core Team */}
              <section className="app-card p-5 sm:p-6">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <h2 className="app-section-title">Core Team</h2>
                    <span className="inline-flex items-center rounded-full border border-app-border bg-app-raised px-2.5 py-0.5 text-xs font-medium tabular-nums text-zinc-300">
                      {filledCoreSlots} / 3 filled
                    </span>
                  </div>
                </div>
                <p className="mb-5 text-sm text-zinc-400">
                  Assign up to three core members from Zynvo, or invite unregistered teammates by email.
                </p>

                <div className="space-y-3">
                  {[1, 2, 3].map((num) => {
                    const currentValue =
                      num === 1 ? coremember1 : num === 2 ? coremember2 : coremember3;
                    const setter =
                      num === 1 ? setCoreMember1 : num === 2 ? setCoreMember2 : setCoreMember3;
                    const saved = slotEmail(clubData[`coremember${num}`]);
                    const busyKey = `core-remove:${num}`;
                    return (
                      <div
                        key={num}
                        className="space-y-2.5 rounded-xl border border-app-border bg-app-bg/70 p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-app-raised text-xs font-semibold tabular-nums text-zinc-300">
                              {num}
                            </span>
                            <span className="text-sm font-medium text-zinc-200">
                              {saved || `Open core slot ${num}`}
                            </span>
                          </div>
                          {saved && (
                            <button
                              type="button"
                              onClick={() =>
                                void runAction(busyKey, () => removeCoreMember(saved))
                              }
                              disabled={Boolean(busy)}
                              className="inline-flex h-7 items-center rounded-lg border border-red-500/25 bg-red-500/10 px-2.5 text-xs font-medium text-red-300 hover:bg-red-500/20 disabled:opacity-50"
                            >
                              {busy === busyKey ? 'Removing…' : 'Remove'}
                            </button>
                          )}
                        </div>
                        <MemberSelect
                          members={members}
                          value={slotEmail(currentValue)}
                          onChange={setter}
                          onSearch={searchPeople}
                          placeholder="Search anyone on Zynvo"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => void runAction('core-add', addCoreMembers)}
                    disabled={Boolean(busy)}
                    className="app-btn-primary h-9 px-4 text-xs"
                  >
                    {spinner('core-add')}
                    {busy === 'core-add' ? 'Saving…' : 'Save core team'}
                  </button>
                </div>

                <div className="mt-5 border-t border-app-border pt-5">
                  <CoreTeamByEmail
                    clubId={clubId}
                    token={token}
                    onChanged={() => void fetchClubData(true)}
                    onInvitesChange={setPendingCoreInvites}
                  />
                </div>
              </section>

              {/* Wings */}
              <section className="app-card p-5 sm:p-6">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="app-section-title">Wings</h2>
                  {clubRole && !isFounder && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-app-border bg-app-raised px-2.5 py-0.5 text-[11px] font-medium text-zinc-400">
                      <Lock className="h-3 w-3" /> Founder only
                    </span>
                  )}
                </div>
                <p className="mb-4 text-sm text-zinc-400">
                  Organize club teams into wings such as Design, Sponsorship, or Production.
                </p>

                <div className="mb-4 flex flex-wrap gap-2">
                  {wings.length === 0 ? (
                    <span className="text-xs text-zinc-500">No wings added yet.</span>
                  ) : (
                    wings.map((wing) => (
                      <span
                        key={wing}
                        className="inline-flex items-center gap-1.5 rounded-full border border-app-border bg-app-bg px-3 py-1 text-xs font-medium text-zinc-200"
                      >
                        {wing}
                        {isFounder && (
                          <button
                            type="button"
                            onClick={() => void handleRemoveWing(wing)}
                            disabled={Boolean(busy)}
                            aria-label={`Remove ${wing}`}
                            className="rounded-full p-0.5 text-zinc-500 transition-colors hover:text-red-300 disabled:opacity-50"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </span>
                    ))
                  )}
                </div>

                {isFounder && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={wingDraft}
                      onChange={(e) => setWingDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void handleAddWing();
                        }
                      }}
                      placeholder="Add wing, e.g. Logistics"
                      className="app-input h-10 flex-1 bg-app-bg"
                    />
                    <button
                      type="button"
                      onClick={() => void handleAddWing()}
                      disabled={Boolean(busy) || !wingDraft.trim()}
                      className="app-btn-primary h-10 px-4 text-xs"
                    >
                      {spinner('wings') ?? <Plus className="h-3.5 w-3.5" />}
                      {busy === 'wings' ? 'Saving…' : 'Add wing'}
                    </button>
                  </div>
                )}
              </section>

              {/* Members Table (always open & searchable) */}
              <section className="app-card p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="app-section-title">Members</h2>
                      <span className="inline-flex items-center rounded-full border border-app-border bg-app-raised px-2.5 py-0.5 text-xs font-medium tabular-nums text-zinc-300">
                        {members.length}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-zinc-400">
                      Search club members directly or remove inactive accounts.
                    </p>
                  </div>
                </div>
                <AdminMemberTable
                  members={members}
                  busy={busy}
                  onRemove={(id) => void runAction(`member:${id}`, () => removeMember(id))}
                />
              </section>
            </div>

            {/* EVENTS TAB */}
            <div hidden={activeTab !== 'events'}>
              <EventTab
                events={events}
                token={token}
                initialOpenEventId={initialEventId}
                onClearInitialEvent={() => setInitialEventId(null)}
                onDeleted={(deletedId) =>
                  setEvents((prev) => prev.filter((e) => e.id !== deletedId))
                }
              />
            </div>

            {/* SETTINGS TAB */}
            <div hidden={activeTab !== 'settings'} className="space-y-5">
              {/* Club Identity */}
              <section className="app-card space-y-5 p-5 sm:p-6">
                <div>
                  <h2 className="app-section-title">Club Identity</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Update how your club appears across discovery, events, and posts.
                  </p>
                </div>

                <ClubNameEditor
                  clubId={clubId}
                  clubName={clubData.name}
                  token={token}
                  onUpdated={(name) => setClubData((prev: any) => ({ ...prev, name }))}
                />

                <div className="rounded-xl border border-app-border bg-app-bg/70 p-4">
                  <h3 className="mb-3 text-sm font-semibold text-zinc-100">Club logo</h3>
                  <ClubLogoEditor
                    clubId={clubId}
                    clubName={clubData.name}
                    token={token}
                    currentLogo={clubData.profilePicUrl}
                    onUpdated={(url) =>
                      setClubData((prev: any) => ({ ...prev, profilePicUrl: url }))
                    }
                  />
                </div>

                <div className="rounded-xl border border-app-border bg-app-bg/70 p-4">
                  <h3 className="mb-1.5 text-sm font-semibold text-zinc-100">
                    Membership criteria
                  </h3>
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-zinc-400">
                    {clubData?.requirements?.trim()
                      ? clubData.requirements
                      : 'No membership criteria provided.'}
                  </p>
                </div>
              </section>

              {/* Social Links */}
              <section className="app-card p-5 sm:p-6">
                <div className="mb-4">
                  <h2 className="app-section-title">Social Links</h2>
                  <p className="mt-1 text-sm text-zinc-400">
                    Current links are pre-filled so you never overwrite them accidentally.
                  </p>
                </div>
                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="social-instagram"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400"
                    >
                      <Instagram className="h-3.5 w-3.5 text-zinc-500" />
                      Instagram
                    </label>
                    <input
                      id="social-instagram"
                      type="url"
                      value={instagram}
                      onChange={(e) => setInstagramLink(e.target.value)}
                      placeholder="https://instagram.com/..."
                      className="app-input h-10 bg-app-bg text-xs"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="social-twitter"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400"
                    >
                      <Twitter className="h-3.5 w-3.5 text-zinc-500" />
                      X / Twitter
                    </label>
                    <input
                      id="social-twitter"
                      type="url"
                      value={twitter}
                      onChange={(e) => setTwitterLink(e.target.value)}
                      placeholder="https://x.com/..."
                      className="app-input h-10 bg-app-bg text-xs"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="social-linkedin"
                      className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-400"
                    >
                      <Linkedin className="h-3.5 w-3.5 text-zinc-500" />
                      LinkedIn
                    </label>
                    <input
                      id="social-linkedin"
                      type="url"
                      value={linkedin}
                      onChange={(e) => setLinkedinLink(e.target.value)}
                      placeholder="https://linkedin.com/..."
                      className="app-input h-10 bg-app-bg text-xs"
                    />
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => void runAction('links', updateClubLinks)}
                    disabled={Boolean(busy)}
                    className="app-btn-primary h-9 px-4 text-xs"
                  >
                    {spinner('links')}
                    {busy === 'links' ? 'Saving…' : 'Save social links'}
                  </button>
                </div>
              </section>

              {/* Danger Zone */}
              <section className="space-y-4 rounded-xl border border-red-500/30 bg-red-950/10 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="flex items-center gap-2 text-lg font-semibold text-red-300">
                      <AlertTriangle className="h-[18px] w-[18px]" />
                      Danger Zone
                    </h2>
                    <p className="mt-0.5 text-xs text-red-200/70">
                      Sensitive actions that change ownership or permanently delete this club.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-red-500/35 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-red-300">
                    Founder only
                  </span>
                </div>

                {clubRole && !isFounder ? (
                  <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-red-500/25 bg-app-bg/50 p-4 text-xs text-zinc-400">
                    <Lock className="h-4 w-4 shrink-0 text-zinc-500" />
                    <span>
                      Only the founder can transfer ownership or delete{' '}
                      <strong className="text-zinc-200">{clubData.name}</strong>.
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="rounded-xl border border-app-border bg-app-bg/70 p-4">
                      <h3 className="text-sm font-semibold text-zinc-100">Transfer ownership</h3>
                      <p className="mt-1 text-xs text-zinc-400">
                        Moves the founder&apos;s head seat and title to the new owner.
                      </p>
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <input
                          type="email"
                          value={newOwnerEmail}
                          onChange={(e) => setNewOwnerEmail(e.target.value)}
                          placeholder="New owner email"
                          className="app-input h-10 flex-1 bg-app-surface text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => void runAction('transfer', transferOwnership)}
                          disabled={Boolean(busy) || !newOwnerEmail.trim()}
                          className="app-btn-secondary h-10 px-4 text-xs"
                        >
                          {spinner('transfer')}
                          {busy === 'transfer' ? 'Transferring…' : 'Transfer ownership'}
                        </button>
                      </div>
                    </div>

                    <DeleteClubSection
                      clubId={clubId}
                      clubName={clubData.name}
                      token={token}
                    />
                  </>
                )}
              </section>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
