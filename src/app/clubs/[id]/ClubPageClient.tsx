'use client';
import { getEventRegistrationState, eventRegistrationLabel } from '@/lib/eventRegistration';
import { useEventClock } from '@/hooks/useEventClock';
import { eventShareUrl } from '@/lib/eventLinks';

import CampusPreviewPlayLink from '@/components/CampusPreviewPlayLink';
import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/legacy/image';
import ClubLogo, { clubLogoSrc } from '@/components/ClubLogo';
import ClubTeam, { type ClubLinkCard, type PublicClubHead } from '@/components/clubs/ClubTeam';
import { checkClubRole } from '@/hooks/useClubRole';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import { asWebp } from '@/lib/images';
import Link from 'next/link';
import {
  CalendarDays,
  Users,
  MapPin,
  Globe,
  Share2,
  Clock,
  Flag,
  Mail,
  Phone,
  Star,
  Heart,
  Zap,
  Award,
  Sparkles,
  Copy,
  Check,
  ExternalLink,
  ChevronRight,
  UserPlus,
  MessageCircle,
  BookOpen,
  Target,
  TrendingUp,
  Crown,
  Shield,
  Building,
  ArrowLeft,
  Calendar,
  UserCheck,
  Settings,
  MoreVertical,
  Share,
  Bell,
  Activity,
  Briefcase,
  GraduationCap,
  Search,
  Plus,
  Eye,
  Instagram,
  Linkedin,
  Twitter,
} from 'lucide-react';
import JoinClubModal from '../joinclub';
import CreateEventModal from '../../events/components/EventCreationModel';
import { useParams, useRouter } from 'next/navigation';
import axios from 'axios';
import {
  ClubTypeProps,
  EventResponse,
  EventType,
} from '@/types/global-Interface';

type ClubAnnouncement = { id: string; Title: string; Description: string };

interface ClubApiResponse {
  msg: string;
  club: {
    id: string;
    name: string;
    collegeName: string;
    description: string;
    type: string;
    founderEmail: string;
    clubContact: string;
    requirements: string;
    facultyEmail: string;
    profilePicUrl: string;
    wings: string;
    announcements?: ClubAnnouncement[];
    heads?: PublicClubHead[];
    parentClub?: ClubLinkCard | null;
    subClubs?: ClubLinkCard[];
    members: {
      id: string;
      name: string;
      email: string;
      profileAvatar: string;
      course: string;
      year: string;
      role?: 'founder' | 'admin' | 'member';
    }[];
  };
}

interface UserApiResponse {
  user: {
    email: string;
    name?: string;
    id?: string;
  };
}
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import ZynvoClubAnnouncement from '@/components/ZynvoClubAnnouncement';
import NoTokenModal from '@/components/modals/remindModal';
import { buildAuthHref } from '@/lib/authReturnTo';
import { getSafeErrorMessage } from '@/lib/safe-error';
import { setClubGroup, track } from '@/lib/analytics';
import { useDataChanged } from '@/lib/dataEvents';
import { FadeIn } from '@/components/motion';
import { ClubDetailSkeleton, EmptyState } from '@/components/feedback';

// All dynamic content is driven by backend data; no hardcoded demo content

export default function ClubPage() {
  const param = useParams();
  const id = param.id as string;
  const router = useRouter();
  const eventNow = useEventClock();
  const [eventSearch, setEventSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');
  const [activeTab, setActiveTab] = useState<'announcements' | 'events' | 'members' | 'social'>('events');
  const [club, setClub] = useState<ClubTypeProps>({
    id: '',
    name: '',
    collegeName: '',
    description: '',
    members: [],
    image: '/default-club-image.jpg',
    category: 'tech',
    profileAvatar: '',
    founderEmail: '',
    facultyEmail: '',
    type: 'tech',
    profilePicUrl: '',
    clubContact: '',
    requirements: '',
    wings: '',
  });
  const [recruitmentNotice, setRecruitmentNotice] = useState<ClubAnnouncement>();
  const [event, setEvent] = useState<EventType[]>([]);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isCreateEventModalOpen, setIsCreateEventModalOpen] = useState(false);
  // New event created from this page (or a club change): refetch right away.
  const [clubReload, setClubReload] = useState(0);
  useDataChanged(['event', 'club'], () => setClubReload((n) => n + 1));
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(true);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);
 const [usersClub,setUserClub]=useState<boolean>(false)
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [currentUser, setCurrentUser] = useState<{ email?: string; id?: string; clubName?: string } | null>(null);
  const [userJoinedClubIds, setUserJoinedClubIds] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [team, setTeam] = useState<{ heads: PublicClubHead[]; parentClub: ClubLinkCard | null; subClubs: ClubLinkCard[] }>({
    heads: [], parentClub: null, subClubs: [],
  });
  const [socialLinks, setSocialLinks] = useState<{
    instagram?: string;
    linkedin?: string;
    twitter?: string;
  }>({});
  const [openCriteriaModal, setOpenCriteriaModal] = useState<boolean>(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [hasTokenForModal, setHasTokenForModal] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [requiresSignin, setRequiresSignin] = useState(false);
  const [copiedInviteLink, setCopiedInviteLink] = useState(false);
  const [inviteFullUrl, setInviteFullUrl] = useState('');
  const inviteLinkInputRef = useRef<HTMLInputElement>(null);
  const clubInvitePath = `/clubs/${id}`;
  const signupInviteHref = buildAuthHref('/auth/signup', clubInvitePath);
  const signinInviteHref = buildAuthHref('/auth/signin', clubInvitePath);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      setInviteFullUrl(new URL(signupInviteHref, window.location.origin).href);
    } catch {
      setInviteFullUrl('');
    }
  }, [signupInviteHref]);

  const getMemberCount = (c: { members?: unknown; memberCount?: number; membersCount?: number }): number => {
    if (typeof c?.members === 'number') return c.members as number;
    if (Array.isArray(c?.members)) return c.members.length;
    if (typeof c?.memberCount === 'number') return c.memberCount;
    if (typeof c?.membersCount === 'number') return c.membersCount;
    return 0;
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tok = localStorage.getItem('token');
      const session = sessionStorage.getItem('activeSession');

      if (tok) {
        setHasTokenForModal(true);
      } else {
        // No token - user needs to sign up
        setHasTokenForModal(false);
        setRequiresSignin(false);
        setIsAuthModalOpen(true);
        setLoading(false);
        setAuthChecked(true);
        return;
      }

      if (session !== 'true') {
        // Has token but no session - user needs to sign in
        setHasTokenForModal(true);
        setRequiresSignin(true);
        setIsAuthModalOpen(true);
        setLoading(false);
        setAuthChecked(true);
        return;
      }
      setToken(tok);
      setRequiresSignin(false);
      setAuthChecked(true);
    }
  }, [router, signinInviteHref]);
  // Heads and core members of *this* club see Admin Controls (works for people who run several clubs).
  useEffect(() => {
    if (!token || !id) return;
    let cancelled = false;
    checkClubRole(token, String(id)).then((role) => { if (!cancelled) setIsAdmin(role.authorized); });
    return () => { cancelled = true; };
  }, [token, id]);

  useEffect(() => {
    async function call() {
      // No token: the sign-in modal (opened above) already explains this.
      if (!token) return;

      try {
        setLoading(true);

        // Fetch club data
        const response = await axios.get<ClubApiResponse>(
          `/api/v1/clubs/${id}`,
          {
            headers: {
              authorization: `Bearer ${token}`,
            },
          }
        );

        console.log('Club data:', response.data.club);

        // Set club data
        const clubData = response.data.club;
        setClubGroup(clubData.id, {
          name: clubData.name,
          college: clubData.collegeName,
          type: clubData.type,
          member_count: clubData.members?.length ?? 0,
        });
        track('club_viewed', {
          club_id: clubData.id,
          club_type: clubData.type || null,
          member_count: clubData.members?.length ?? 0,
        });
        setTeam({
          heads: clubData.heads ?? [],
          parentClub: clubData.parentClub ?? null,
          subClubs: clubData.subClubs ?? [],
        });
        setRecruitmentNotice(clubData.announcements?.find(({ Title }) =>
          /\b(auditions?|recruitment|tryouts?|applications?)\b/i.test(Title)
        ));
        setClub({
          id: clubData.id,
          name: clubData.name,
          collegeName: clubData.collegeName,
          description: clubData.description,
          members: clubData.members || [],
          profileAvatar: clubData.members?.[0]?.profileAvatar,
          founderEmail: clubData.founderEmail,
          facultyEmail: clubData.facultyEmail,
          image: clubLogoSrc(clubData.profilePicUrl, clubData.name),
          category: clubData.type || 'tech',
          requirements: (clubData as any).requirements || '',
          clubContact: (clubData as any).clubContact || '',
          wings: (clubData as any).wings || '',
        });

        // Set social media links
        setSocialLinks({
          instagram: (clubData as any).instagram || undefined,
          linkedin: (clubData as any).linkedin || undefined,
          twitter: (clubData as any).twitter || undefined,
        });

        try {
          const response2 = await axios.get<EventResponse>(
            `/api/v1/events/eventByClub/${id}`,
            {
              headers: {
                authorization: `Bearer ${token}`,
              },
            }
          );

          const events = response2.data.event;

          const filteredEvents = events.map((e) => {
            const imageUrl = e.posterUrl || e.eventHeaderImage || '/default-event-image.jpg';
            console.log('Event image mapping:', {
              eventId: e.id,
              eventName: e.EventName,
              posterUrl: e.posterUrl,
              eventHeaderImage: e.eventHeaderImage,
              finalImage: imageUrl
            });
            return {
              startDate: e.startDate || undefined,
              endDate: e.endDate instanceof Date ? e.endDate.toISOString() : e.endDate || undefined,
              applicationStartDate: e.applicationStartDate,
              applicationEndDate: e.applicationEndDate,
              publishAt: e.publishAt ?? null,
              applicationStatus: e.applicationStatus,
              id: e.id,
              EventName: e.EventName,
              description: e.description,
              clubName: e.clubName,
              createdAt: new Date(e.createdAt), // Convert string to Date
              image: imageUrl,
              title: e.EventName,
              Venue: e.Venue,
            };
          });

          setEvent(filteredEvents);
        } catch (eventError) {
          console.error('Error fetching events:', eventError);
          // Set empty events array if events fetch fails
          setEvent([]);
        }

      } catch (error: any) {
        console.error('Error fetching club data:', error);
        if (error.response?.status === 404) {
          toast('Club not found');
        } else {
          toast('Failed to load club data');
        }
      } finally {
        setLoading(false);
      }
    }

    if (token && id) {
      call();
    }
  }, [id, token, router, signinInviteHref, clubReload]);
  useEffect(() => {
    setIsAdmin(false);
    if (!token || !id) return;
    const controller = new AbortController();
    axios.get<{ founder: boolean | string }>(`/api/v1/user/isClubAdmin/${id}`, {
      headers: { authorization: `Bearer ${token}` },
      signal: controller.signal,
    }).then(({ data }) => {
      setIsAdmin(data.founder === true || data.founder === 'true');
    }).catch(() => { if (!controller.signal.aborted) setIsAdmin(false); });
    return () => controller.abort();
  }, [id, token]);
useEffect(() => {
  const fetchUserData = async () => {
    try {
      const userResponse = await axios.get<UserApiResponse>(
        `/api/v1/user/getUser`,
        {
          headers: {
            authorization: `Bearer ${token}`,
          },
        }
      );
      const userData = userResponse.data.user as any;

      // Check if the user's club ID matches the current club ID
      if (userData.clubId === id) {
        setUserClub(true);
      }


      setCurrentUser(userData);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  if (token) {
    fetchUserData();
  }
}, [token]);

  if (loading) {
    return (
      <ClubDetailSkeleton />
    );
  }

  if (authChecked && (!token || requiresSignin)) {
    const primaryHref = requiresSignin ? signinInviteHref : signupInviteHref;
    const primaryLabel = requiresSignin ? 'Sign in to continue' : 'Sign up to join';

    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="app-card w-full max-w-lg p-6 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl border border-app-border bg-app-raised text-yellow-400">
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Join this club on Zynvo</h1>
          <p className="text-gray-300 mb-6">
            Sign up or sign in with this invite link and we will bring you back to this club page.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href={primaryHref} className="flex-1">
              <Button className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-semibold">
                {primaryLabel}
              </Button>
            </Link>
            <Link href={signinInviteHref} className="flex-1">
              <Button
                variant="outline"
                className="w-full border-yellow-500/50 text-yellow-300 hover:bg-yellow-500/10"
              >
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!club || !club.id) {
    return (
      <EmptyState
        icon={Users}
        title="Club not found"
        description="The club you're looking for doesn't exist or has been removed."
        className="min-h-[60vh]"
      >
        <Link href="/clubs" className="app-btn-secondary">
          Browse clubs
        </Link>
      </EmptyState>
    );
  }

  const handleJoinClick = () => {
    console.log('Join button clicked, usersClub:', usersClub);
    setIsJoinModalOpen(true);
  };

  const handleLeaveClub = async () => {
    if (!token) {
      toast('Login required', { id: 'login-required',
        action: {
          label: 'Sign in',
          onClick: () => router.push(signinInviteHref),
        },
      });
      return;
    }

    try {
      const leaveResponse = await axios.post<{ message?: string; msg?: string }>(
        `/api/v1/user/leaveClub/${id}`,
        null,
        {
          headers: {
            authorization: `Bearer ${token}`,
          },
        }
      );

      track('club_left', { club_id: id, source: 'club_page' });
      toast.success(leaveResponse.data.message || leaveResponse.data.msg || 'Successfully left the club');
      setUserClub(false);

      // Refresh the page to update the UI
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error: any) {
      console.error('Error leaving club:', error);
      const errorMsg = getSafeErrorMessage(error, 'Failed to leave club. Please try again.');
      if (errorMsg.toLowerCase().includes('not a member of this club') || error?.response?.status === 403) {
        toast.error('You are not a member of this club');
      } else {
        toast.error(errorMsg);
      }
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedEmail(type);
      toast.success(`${type} copied to clipboard!`);
      setTimeout(() => setCopiedEmail(null), 2000);
    } catch (err) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleShare = async (eventToShare?: EventType) => {
    const shareData = eventToShare ? { title: eventToShare.EventName, text: eventToShare.description, url: eventShareUrl(eventToShare.id) } : {
      title: `${club.name} - ${club.collegeName}`,
      text: `Check out this amazing club: ${club.name} at ${club.collegeName}. ${club.description}`,
      url: window.location.href,
    };

    const canNativeShare =
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare(shareData);
    if (eventToShare) track('event_shared', { event_id: eventToShare.id, method: canNativeShare ? 'native' : 'clipboard', source: 'club_page' });
    else track('club_shared', { club_id: club.id, method: canNativeShare ? 'native' : 'clipboard', source: 'club_page' });
    // Check if Web Share API is supported
    if (canNativeShare) {
      try {
        await navigator.share(shareData);
        toast.success(eventToShare ? 'Event shared successfully!' : 'Club shared successfully!');
      } catch (err) {
        // User cancelled sharing or error occurred
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Error sharing:', err);
          toast.error('Failed to share this link');
        }
      }
    } else {
      // Fallback: Copy URL to clipboard
      try {
        await navigator.clipboard.writeText(shareData.url);
        toast.success(eventToShare ? 'Event link copied to clipboard!' : 'Club link copied to clipboard!');
      } catch (err) {
        console.error('Error copying to clipboard:', err);
        toast.error('Failed to copy link to clipboard');
      }
    }
  };

  const handleCopyInviteLink = () => {
    const inviteUrl = inviteFullUrl;
    if (!inviteUrl) {
      toast.error('Invite link is not ready yet — wait a moment and try again.');
      return;
    }

    const copyFromElement = (el: HTMLInputElement | HTMLTextAreaElement): boolean => {
      const wasReadOnly = 'readOnly' in el ? el.readOnly : false;
      try {
        if ('readOnly' in el) el.readOnly = false;
        el.focus();
        el.select();
        el.setSelectionRange(0, inviteUrl.length);
        return document.execCommand('copy');
      } catch {
        return false;
      } finally {
        if ('readOnly' in el) el.readOnly = wasReadOnly;
      }
    };

    const copyViaOverlayTextarea = (): boolean => {
      const ta = document.createElement('textarea');
      ta.value = inviteUrl;
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.width = '100%';
      ta.style.height = '100%';
      ta.style.opacity = '0';
      ta.style.zIndex = '2147483647';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, inviteUrl.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    };

    // Prefer synchronous copy (same user gesture) — Clipboard API can fail or detach from gesture.
    const ok =
      (inviteLinkInputRef.current && copyFromElement(inviteLinkInputRef.current)) ||
      copyViaOverlayTextarea();

    if (ok) {
      setCopiedInviteLink(true);
      toast.success('Invite link copied!');
      setTimeout(() => setCopiedInviteLink(false), 2000);
      return;
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText && window.isSecureContext) {
      void navigator.clipboard.writeText(inviteUrl).then(
        () => {
          setCopiedInviteLink(true);
          toast.success('Invite link copied!');
          setTimeout(() => setCopiedInviteLink(false), 2000);
        },
        () => {
          toast.error('Could not copy — tap the link field, select all, then copy.');
          inviteLinkInputRef.current?.focus();
          inviteLinkInputRef.current?.select();
        }
      );
      return;
    }

    toast.error('Could not copy automatically — tap the link field, select all, then copy.');
    inviteLinkInputRef.current?.focus();
    inviteLinkInputRef.current?.select();
  };

  const getTypeColor = (type: string) => {
    const typeLower = type.toLowerCase();
    switch (typeLower) {
      case 'tech':
      case 'technology':
        return 'from-cyan-500/20 to-blue-500/20 text-cyan-300 border-cyan-400/30';
      case 'cultural':
        return 'from-purple-500/20 to-pink-500/20 text-purple-300 border-purple-400/30';
      case 'business':
        return 'from-emerald-500/20 to-green-500/20 text-emerald-300 border-emerald-400/30';
      case 'social':
        return 'from-yellow-500/20 to-amber-500/20 text-yellow-300 border-yellow-400/30';
      case 'literature':
      case 'literary':
        return 'from-orange-500/20 to-red-500/20 text-orange-300 border-orange-400/30';
      case 'design':
        return 'from-pink-500/20 to-rose-500/20 text-pink-300 border-pink-400/30';
      case 'sports':
        return 'from-red-500/20 to-orange-500/20 text-red-300 border-red-400/30';
      case 'music':
        return 'from-indigo-500/20 to-purple-500/20 text-indigo-300 border-indigo-400/30';
      default:
        return 'from-gray-500/20 to-slate-500/20 text-gray-300 border-gray-400/30';
    }
  };

  // Helper function to get member role
  const getMemberRole = (member: any): 'founder' | 'admin' | 'member' => {
    if (member.role) return member.role;
    if (member.email && club.founderEmail && member.email.toLowerCase() === club.founderEmail.toLowerCase()) {
      return 'founder';
    }
    return 'member';
  };

  // Helper function to get the founder member
  const getFounder = (): any => {
    // The server marks the founder (role: 'founder'); emails are only sent to the club's own team.
    return club.members?.find(
      (member: any) =>
        member.role === 'founder' ||
        (member.email && club.founderEmail && member.email.toLowerCase() === club.founderEmail.toLowerCase())
    );
  };

  // Helper function to sort members with founder first
  const getSortedMembers = () => {
    if (!Array.isArray(club.members)) return [];

    return [...club.members].sort((a: any, b: any) => {
      const roleA = getMemberRole(a);
      const roleB = getMemberRole(b);
      const roleOrder = { founder: 0, admin: 1, member: 2 };
      return roleOrder[roleA] - roleOrder[roleB];
    });
  };

  // Helper function to get role badge config
  const getRoleBadgeConfig = (role: 'founder' | 'admin' | 'member') => {
    const config: Record<string, { emoji: string; label: string; color: string; bgColor: string; borderColor: string }> = {
      founder: {
        emoji: '👑',
        label: 'Club Founder',
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-400/10',
        borderColor: 'border-yellow-400/30',
      },
      admin: {
        emoji: '⚡',
        label: 'Club Admin',
        color: 'text-zinc-200',
        bgColor: 'bg-zinc-800',
        borderColor: 'border-zinc-700',
      },
      member: {
        emoji: '🤝',
        label: 'Club Member',
        color: 'text-zinc-400',
        bgColor: 'bg-app-raised',
        borderColor: 'border-app-border',
      },
    };
    return config[role] || config.member;
  };

  const drafts = event.filter(item => item.applicationStatus?.toLowerCase() === 'draft');
  const publishedEvents = event.filter(item => item.applicationStatus?.toLowerCase() !== 'draft');
  const visibleEvents = publishedEvents.filter(item => {
    const matchesText = [item.EventName, item.description, item.Venue].some(value => value?.toLowerCase().includes(eventSearch.trim().toLowerCase()));
    const state = getEventRegistrationState(item, eventNow);
    return matchesText && (eventFilter === 'all' || state === eventFilter);
  });

  const clubTabs = [
    { id: 'events', label: 'Events', icon: Calendar, count: event.length },
    { id: 'members', label: 'Members', icon: Users, count: getMemberCount(club) },
    { id: 'social', label: 'Social', icon: Share2 },
    { id: 'announcements', label: 'Announcements', icon: Bell },
  ] as const;

  return (
    <div className="w-full pointer-events-auto">
      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'Clubs', path: '/clubs' },
          { name: club.name || 'Club', path: '/clubs/' + String(param.id || '') },
        ]}
      />

      {/* Club header */}
      <FadeIn as="section" className="mt-6 flex flex-col gap-5 border-b border-app-border pb-6 sm:flex-row sm:items-center">
        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-app-border bg-app-raised md:h-24 md:w-24">
          <ClubLogo
            src={club.image}
            name={club.name}
            width={128}
            height={128}
            className="object-cover w-full h-full"
            priority
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="mb-1.5 flex items-center gap-1.5 text-sm text-zinc-400">
            <MapPin size={14} className="flex-shrink-0 text-zinc-500" />
            <span className="truncate">{club.collegeName}</span>
          </p>
          <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight text-zinc-50 sm:text-4xl">
            {club.name}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="app-chip cursor-default hover:border-app-border hover:text-zinc-300">
              <Users size={12} className="text-zinc-500" />
              {getMemberCount(club)} members
            </span>
            <span className="app-chip cursor-default capitalize hover:border-app-border hover:text-zinc-300">
              {String(club.category || club.type || 'general').toString()}
            </span>
            {club.isPopular && (
              <span className="app-chip app-chip-active cursor-default">Popular</span>
            )}
            {club.isNew && (
              <span className="app-chip app-chip-active cursor-default">New</span>
            )}
          </div>
        </div>
      </FadeIn>

      {/* Club details */}
      <FadeIn delay={0.05} className="pt-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Left: Description */}
          <div className="flex-1">
            <div className="app-card p-5">
              <div className="mb-2 flex items-start justify-between gap-3">
                <h2 className="text-sm font-semibold text-zinc-100">About</h2>
                <button
                  onClick={() => setOpenCriteriaModal(true)}
                  className="text-xs font-medium text-yellow-400/90 transition-colors hover:text-yellow-300"
                  title="View membership criteria"
                >
                  Membership criteria
                </button>
              </div>
              <p
                className="text-sm leading-relaxed text-zinc-300"
                style={
                  isDescriptionExpanded
                    ? undefined
                    : {
                        display: '-webkit-box',
                        WebkitBoxOrient: 'vertical' as any,
                        WebkitLineClamp: 3,
                        overflow: 'hidden',
                      }
                }
              >
                {club.description || 'No description available.'}
              </p>
              {club?.description && club.description.length > 150 && (
                <button
                  onClick={() => setIsDescriptionExpanded((v) => !v)}
                  className="mt-2 text-xs font-medium text-yellow-400 transition-colors hover:text-yellow-300"
                >
                  {isDescriptionExpanded ? 'Show less' : 'Read more'}
                </button>
              )}
            </div>

            <ClubTeam heads={team.heads} parentClub={team.parentClub} subClubs={team.subClubs} />
          </div>

          {/* Right: Actions */}
          <div className="flex flex-col gap-3 pointer-events-auto lg:w-[340px]">
            <Button
              onClick={handleJoinClick}
              className="relative z-10 h-11 w-full rounded-lg bg-yellow-400 font-semibold text-black hover:bg-yellow-300 pointer-events-auto"
            >
              <UserPlus className="h-4 w-4" />
              Join club
            </Button>

            {isAdmin && (
              <Link href={`/admin/${id}`}>
                <Button
                  variant="outline"
                  className="h-10 w-full rounded-lg border-app-border bg-app-surface text-zinc-200 hover:bg-app-raised hover:text-white"
                >
                  <Settings className="h-4 w-4" />
                  Admin controls
                </Button>
              </Link>
            )}

            <div className="app-card p-3.5">
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-zinc-300">
                <UserPlus className="h-3.5 w-3.5 text-zinc-500" />
                Invite link
              </div>
              <div className="flex overflow-hidden rounded-lg border border-app-border bg-app-bg">
                <input
                  ref={inviteLinkInputRef}
                  readOnly
                  value={inviteFullUrl}
                  onClick={(e) => e.currentTarget.select()}
                  onFocus={(e) => e.currentTarget.select()}
                  className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-zinc-300 outline-none"
                  aria-label="Club invite link"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleCopyInviteLink();
                  }}
                  className="relative z-10 inline-flex cursor-pointer items-center justify-center gap-1.5 border-l border-app-border bg-app-raised px-3 py-2 text-xs font-medium text-zinc-100 transition-colors hover:bg-zinc-800"
                  title="Copy invite link"
                >
                  {copiedInviteLink ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedInviteLink ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className={`mt-2 text-xs ${copiedInviteLink ? 'text-emerald-300' : 'text-zinc-500'}`}>
                {copiedInviteLink
                  ? 'Invite link copied to clipboard.'
                  : 'Share this with students to bring them back here after signup.'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={() => void handleShare()}
                variant="outline"
                className="h-10 rounded-lg border-app-border bg-app-surface text-zinc-200 hover:bg-app-raised hover:text-white"
                title="Share this club"
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button
                variant="outline"
                className="h-10 rounded-lg border-app-border bg-app-surface text-zinc-400 hover:bg-app-raised hover:text-white"
                title="Report club"
              >
                <Flag className="h-4 w-4" />
                Report
              </Button>
            </div>
          </div>
        </div>
      </FadeIn>

      {/* Section tabs */}
      <div className="sticky top-0 z-30 -mx-4 mt-8 border-b border-app-border bg-app-bg/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 md:-mx-8 md:px-8">
        <div
          role="tablist"
          aria-label="Club sections"
          className="app-tabs max-w-full overflow-x-auto scrollbar-hide"
        >
          {clubTabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className="app-tab flex-shrink-0"
              >
                <Icon className="h-4 w-4" />
                {tab.label}
                {'count' in tab && (
                  <span
                    className={`rounded px-1.5 text-xs tabular-nums ${
                      selected ? 'bg-yellow-400/15 text-yellow-300' : 'bg-app-raised text-zinc-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content - Responsive Design */}
      <div className="py-6 md:py-8">
        {/* Tab Content */}
        <div className="space-y-4 sm:space-y-6 md:space-y-8">
          {/* Events Tab */}
          {recruitmentNotice && activeTab === 'events' && (
            <details className="mb-5 rounded-xl border border-yellow-400/20 bg-neutral-950 p-4 text-white">
              <summary className="cursor-pointer font-semibold text-yellow-300">Curious about joining this club?</summary>
              <div className="mt-3 space-y-2">
                <h3 className="font-semibold">{recruitmentNotice.Title}</h3>
                <p className="whitespace-pre-line break-words text-sm text-zinc-300">{recruitmentNotice.Description}</p>
                <p className="text-sm text-zinc-300">You can also browse club announcements in the Android app.</p>
                <CampusPreviewPlayLink placement="club_recruitment" />
              </div>
            </details>
          )}

          {activeTab === 'events' && (
            <div className="space-y-4 sm:space-y-6">
              {isAdmin && (
                <section aria-labelledby="club-drafts-heading" className="rounded-xl border border-yellow-400/30 bg-yellow-400/5 p-5">
                  <h2 id="club-drafts-heading" className="text-lg font-bold text-yellow-300">Draft events</h2>
                  <p className="mt-1 text-sm text-zinc-400">Only club heads and core members can see these drafts.</p>
                  {drafts.length === 0 ? (
                    <p className="mt-4 text-sm text-zinc-400">No draft events yet.</p>
                  ) : (
                    <ul className="mt-4 space-y-2">
                      {drafts.map(draft => (
                        <li key={draft.id}>
                          <Link href={`/events/${encodeURIComponent(draft.id)}`} className="flex items-center justify-between gap-4 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-white hover:border-yellow-400">
                            <span className="font-medium">{draft.EventName}</span>
                            <span className="text-sm text-yellow-300">Open draft →</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              )}
              {/* Events Header - Responsive Design */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                  <h2 className="text-xl sm:text-2xl font-bold text-white">Club Events</h2>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="relative flex-1 sm:flex-none">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      aria-label="Search club events"
                      value={eventSearch}
                      onChange={(e) => setEventSearch(e.target.value)}
                      placeholder="Search events..."
                      className="bg-app-raised border border-app-border rounded-lg px-4 py-2 pl-10 text-white text-sm w-full sm:w-48 lg:w-64"
                    />
                  </div>
<select aria-label="Filter club events" value={eventFilter} onChange={(e) => setEventFilter(e.target.value)} className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-200"><option value="all">All events</option><option value="open">Registration open</option><option value="ended">Past events</option></select>
                </div>
              </div>

              {publishedEvents.length === 0 ? (
                <div className="app-card p-8 sm:p-12 md:p-16 text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto bg-app-raised rounded-xl flex items-center justify-center mb-4 sm:mb-6">
                    <CalendarDays className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-zinc-400" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2">No Events Yet</h3>
                  <p className="text-zinc-400 mb-4 sm:mb-6 text-sm sm:text-base">This club hasn't posted any events yet. Be the first to create one!</p>
                  <Button onClick={() => setIsCreateEventModalOpen(true)} className="px-4 py-2 sm:px-6 sm:py-3 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg font-semibold transition-colors text-sm sm:text-base touch-manipulation">
                    Create First Event
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {visibleEvents.length === 0 && <p role="status" className="rounded-xl border border-zinc-800 p-6 text-sm text-zinc-400">No events match these filters.</p>}
                  {visibleEvents.map((eventItem: EventType) => {
                    const registrationState = getEventRegistrationState(eventItem, eventNow);
                    return (
                    <Link
                      key={eventItem.id}
                      href={`/events/${eventItem.id}`}
                      className="block group app-card-interactive overflow-hidden cursor-pointer"
                    >
                      <div className="flex flex-col md:flex-row">
                        {/* Event Image - Mobile Optimized */}
                        <div className="relative w-full md:w-80 h-40 sm:h-48 md:h-auto overflow-hidden">
                          <Image
                            src={asWebp(eventItem.image || '/pic1.jpg')}
                            alt={eventItem.title ? `${eventItem.title} poster` : 'Event poster'}
                            width={320}
                            height={200}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/60 via-transparent to-transparent"></div>
                          <div className="absolute top-3 left-3 sm:top-4 sm:left-4">
                            <span className="px-2 py-1 sm:px-3 sm:py-1 bg-black/70 text-white text-xs font-medium rounded-md backdrop-blur-sm">
                              {eventItem.createdAt.toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {/* Event Content - Mobile Optimized */}
                        <div className="flex-1 p-4 sm:p-6">
                          <div className="flex flex-col h-full">
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-2 sm:mb-3">
                                <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-yellow-400 transition-colors leading-tight">
                                  {eventItem.EventName}
                                </h3>
                              </div>

                              <p className="text-zinc-300 mb-3 sm:mb-4 leading-relaxed text-sm sm:text-base line-clamp-2">
                                {eventItem.description}
                              </p>

                              <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-3 sm:mb-4 text-xs sm:text-sm text-zinc-400">
                                <div className="flex items-center gap-1 sm:gap-2">
                                   <MapPin className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                  <span className="truncate">{eventItem.Venue}</span>
                                </div>
                                <div className="flex items-center gap-1 sm:gap-2">
                                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                                  <span className="hidden sm:inline">Posted {eventItem.createdAt.toLocaleDateString()}</span>
                                  <span className="sm:hidden">{eventItem.createdAt.toLocaleDateString()}</span>
                                </div>
                                <div className="flex items-center gap-1 sm:gap-2">

                                </div>
                                <div className="flex items-center gap-1 sm:gap-2">
                                  <Eye className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />

                                </div>
                              </div>
                            </div>

                            {/* Event Actions - Mobile Optimized */}
                            <p className={`mb-2 text-xs font-medium ${registrationState === 'open' ? 'text-emerald-300' : 'text-zinc-400'}`}>{eventRegistrationLabel(registrationState)}</p>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0 pt-3 sm:pt-4">
                              <div className="flex items-center gap-2 sm:gap-3">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    router.push(`/events/${eventItem.id}`);
                                  }}
                                  className="px-4 py-2 sm:px-6 sm:py-2 bg-yellow-500 hover:bg-yellow-400 text-black rounded-lg font-semibold text-xs sm:text-sm transition-all duration-200 hover:scale-105 active:scale-95 touch-manipulation"
                                >
                                  <UserPlus className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                                  {registrationState === 'open' ? 'RSVP' : 'View event'}
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    void handleShare(eventItem);
                                  }}
                                  className="px-3 py-2 sm:px-4 sm:py-2 bg-app-raised border border-app-border hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-lg font-medium text-xs sm:text-sm transition-all touch-manipulation"
                                  title="Share this event"
                                >
                                  <Share className="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                                  <span className="hidden sm:inline">Share</span>
                                </button>
                              </div>
                              <span
                                className="p-2 rounded-lg bg-app-raised border border-app-border hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all touch-manipulation self-end sm:self-auto inline-flex"
                                title="View event"
                              >
                                <ExternalLink className="w-3 h-3 sm:w-4 sm:h-4" />
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Members Tab */}
          {activeTab === 'members' && (
            <div className="space-y-4 sm:space-y-6">
              {/* Members Header - Responsive Design */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Users className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                  <h2 className="text-xl sm:text-2xl font-bold text-white">Club Members</h2>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="relative flex-1 sm:flex-none">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search members..."
                      className="bg-app-raised border border-app-border rounded-lg px-4 py-2 pl-10 text-white text-sm w-full sm:w-48 lg:w-64"
                    />
                  </div>
                  <select className="bg-app-raised border border-app-border rounded-lg px-3 py-2 text-white text-sm">
                    <option>All</option>
                    <option>Admins</option>
                    <option>Recent</option>
                  </select>
                </div>
              </div>

              {Array.isArray(club.members) && club.members.length > 0 ? (
                <div className="space-y-4">
                  {/* Founder Info Card */}
                  {(() => {
                    const founder = getFounder();
                    if (founder) {
                      const founderRole = getRoleBadgeConfig('founder');
                      return (
                        <div className="app-card border-yellow-400/30 p-4 sm:p-5">
                          <div className="flex items-start gap-4">
                            <div className="relative flex-shrink-0">
                              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 border-yellow-400/50">
                                <Image
                                  src={founder.profileAvatar || '/default-avatar.jpg'}
                                  alt={founder.name || 'Founder'}
                                  width={64}
                                  height={64}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-base sm:text-lg font-bold text-yellow-300">
                                  {founder.name || founder.fullName || founder.username || 'Founder'}
                                </h3>
                                <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${founderRole.bgColor} ${founderRole.color} border ${founderRole.borderColor}`}>
                                  {founderRole.label}
                                </span>
                              </div>
                              {founder.course && (
                                <p className="text-sm text-zinc-300">
                                  {founder.course} {founder.year && `• ${founder.year} Year`}
                                </p>
                              )}
                              {founder.email && (
                                <p className="text-xs text-zinc-400 truncate mt-1">{founder.email}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* Other Members List */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide pl-1">
                      Other Members ({getSortedMembers().filter(m => getMemberRole(m) !== 'founder').length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      {getSortedMembers().filter(m => getMemberRole(m) !== 'founder').slice(0, 20).map((member: any, index: number) => {
                        const memberRole = getMemberRole(member);
                        const roleConfig = getRoleBadgeConfig(memberRole);
                        return (
                          <div
                            key={member.id || index}
                            className="group app-card p-3 sm:p-4 transition-colors duration-150 hover:border-app-border-strong"
                          >
                            <div className="flex items-center gap-3 sm:gap-4">
                              {/* Avatar - Mobile Optimized */}
                              <div className="relative flex-shrink-0">
                                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg overflow-hidden transition-colors">
                                  <Image
                                    src={member.profileAvatar || '/default-avatar.jpg'}
                                    alt={member.name || 'Member'}
                                    width={48}
                                    height={48}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div className="absolute -bottom-0.5 -right-0.5 sm:-bottom-1 sm:-right-1 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 rounded-full"></div>
                              </div>

                              {/* Member Info - Mobile Optimized */}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="text-white font-semibold truncate text-sm sm:text-base">
                                    {member.name || member.fullName || member.username || 'Member'}
                                  </h4>
                                </div>
                                <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${roleConfig.bgColor} ${roleConfig.color} border ${roleConfig.borderColor} mb-1`}>
                                  {roleConfig.label}
                                </span>
                                <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-zinc-400">
                                  {member.course && (
                                    <span className="truncate">{member.course}</span>
                                  )}
                                  {member.course && member.year && <span>•</span>}
                                  {member.year && (
                                    <span>{member.year} Year</span>
                                  )}
                                </div>
                                {member.email && (
                                  <p className="text-xs text-zinc-500 truncate">{member.email}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Load More */}
                  {club.members.length > 20 && (
                    <div className="text-center">
                      <button className="px-6 py-3 bg-app-raised border border-app-border hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-xl font-medium transition-all">
                        Load More Members ({club.members.length - 20} remaining)
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="app-card p-16 text-center">
                  <div className="w-24 h-24 mx-auto bg-app-raised rounded-xl flex items-center justify-center mb-6">
                    <Users className="w-12 h-12 text-zinc-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">No Members Yet</h3>
                  <p className="text-zinc-400 mb-6">Be the first to join this club.</p>
                  {usersClub ? (
                    <div className="app-btn-primary">
                      <UserCheck className="w-5 h-5 mr-2" />
                      You are already joined
                    </div>
                  ) : (
                    <button
                      onClick={handleJoinClick}
                      className="px-6 py-3 bg-yellow-500 hover:bg-yellow-400 text-black rounded-xl font-semibold transition-colors"
                    >
                      Join Now
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Social Tab */}
          {activeTab === 'social' && (
            <div className="space-y-4 sm:space-y-6">
              {/* Social Header - Responsive Design */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Share2 className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                  <h2 className="text-xl sm:text-2xl font-bold text-white">Social Media</h2>
                </div>
              </div>

              {/* Social Links */}
              {(socialLinks.instagram || socialLinks.linkedin || socialLinks.twitter) ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {/* Instagram */}
                  {socialLinks.instagram && (
                    <a
                      href={socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group app-card-interactive p-6 sm:p-8"
                    >
                      <div className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-app-raised rounded-xl flex items-center justify-center transition-colors group-hover:bg-zinc-800">
                          <Instagram className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Instagram</h3>

                        </div>
                        <div className="flex items-center text-white/90 text-sm group-hover:text-white transition-colors">
                          <span>Visit Profile</span>
                          <ExternalLink className="w-4 h-4 ml-2" />
                        </div>
                      </div>
                    </a>
                  )}

                  {/* LinkedIn */}
                  {socialLinks.linkedin && (
                    <a
                      href={socialLinks.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group app-card-interactive p-6 sm:p-8"
                    >
                      <div className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-app-raised rounded-xl flex items-center justify-center transition-colors group-hover:bg-zinc-800">
                          <Linkedin className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg sm:text-xl font-bold text-white mb-2">LinkedIn</h3>
                          <p className="text-white/80 text-sm truncate max-w-full overflow-hidden">{socialLinks.linkedin}</p>
                        </div>
                        <div className="flex items-center text-white/90 text-sm group-hover:text-white transition-colors">
                          <span>Visit Profile</span>
                          <ExternalLink className="w-4 h-4 ml-2" />
                        </div>
                      </div>
                    </a>
                  )}

                  {/* Twitter */}
                  {socialLinks.twitter && (
                    <a
                      href={socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group app-card-interactive p-6 sm:p-8"
                    >
                      <div className="flex flex-col items-center text-center space-y-4">
                        <div className="w-16 h-16 sm:w-20 sm:h-20 bg-app-raised rounded-xl flex items-center justify-center transition-colors group-hover:bg-zinc-800">
                          <Twitter className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Twitter</h3>

                        </div>
                        <div className="flex items-center text-white/90 text-sm group-hover:text-white transition-colors">
                          <span>Visit Profile</span>
                          <ExternalLink className="w-4 h-4 ml-2" />
                        </div>
                      </div>
                    </a>
                  )}
                </div>
              ) : (
                <div className="app-card p-8 sm:p-12 md:p-16 text-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto bg-app-raised rounded-xl flex items-center justify-center mb-4 sm:mb-6">
                    <Share2 className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-zinc-400" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white mb-2">No Social Media Links</h3>
                  <p className="text-zinc-400 mb-4 sm:mb-6 text-sm sm:text-base">This club hasn't added any social media links yet.</p>
                </div>
              )}
            </div>
          )}

          {/* Announcements Tab */}
          {activeTab === 'announcements' && (
            <div className="space-y-4 sm:space-y-6">
              {/* Show announcement component for everyone */}
              <ZynvoClubAnnouncement club={club} />
            </div>
          )}
        </div>
      </div>

      {/* Footer - Mobile Optimized */}
      <footer className="mt-8 sm:mt-12 border-t border-app-border w-full">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-8 py-6 sm:py-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-yellow-400 rounded-lg flex items-center justify-center">
                <span className="text-black font-bold text-sm sm:text-base">Z</span>
              </div>
              <span className="text-base sm:text-lg font-bold text-white">Zynvo</span>
              <span className="text-zinc-500 text-xs sm:text-sm hidden sm:inline">• Campus Communities</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
              <div className="flex items-center gap-3 sm:gap-4">
                <a href="#" className="text-zinc-400 hover:text-yellow-400 transition-colors touch-manipulation">
                  <Globe className="w-4 h-4" />
                </a>
                <button
                  onClick={() => void handleShare()}
                  className="text-zinc-400 hover:text-yellow-400 transition-colors touch-manipulation"
                  title="Share this club"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-zinc-500 text-xs sm:text-sm text-center sm:text-left">
                © 2026 Zynvo. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Join Club Modal */}
      {club && (
        <JoinClubModal
          isOpen={isJoinModalOpen}
          onClose={() => setIsJoinModalOpen(false)}
          clubName={club.name}
          clubImage={club.image || '/zynvo-new-logo.png'}
          clubId={id}
          requirements={club.requirements}
          onSuccess={() => setUserClub(true)}
        />
      )}

      {/* Create Event Modal */}
      <CreateEventModal
        isOpen={isCreateEventModalOpen}
        onClose={() => setIsCreateEventModalOpen(false)}
      />

      {/* Membership Criteria Modal */}
      {openCriteriaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpenCriteriaModal(false)}></div>
          <div className="relative z-10 w-full max-w-xl mx-4 bg-app-surface border border-app-border rounded-xl p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xl font-semibold text-yellow-300">Membership Criteria</h3>
              <button
                onClick={() => setOpenCriteriaModal(false)}
                className="text-sm text-yellow-400/80 hover:text-yellow-300"
              >
                Close
              </button>
            </div>
            <div className="max-h-80 overflow-auto pr-1 text-zinc-200 leading-relaxed whitespace-pre-wrap">
              {club?.requirements?.trim() ? club.requirements : 'No membership criteria provided.'}
            </div>
          </div>
        </div>
      )}

      <NoTokenModal isOpen={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} hasToken={hasTokenForModal} />
    </div>
  );
}
