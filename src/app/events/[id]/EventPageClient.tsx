'use client';
import { TemplateSummary, type Details } from '../components/EventTemplates';
import { StreamCard } from '../components/Livestream';
import ProfileAppPrompt from '@/components/ProfileAppPrompt';
import { fetchRegistrationProfile } from '@/lib/registrationProfile';
import { getEventRegistrationState, eventRegistrationLabel } from '@/lib/eventRegistration';
import { useEventClock } from '@/hooks/useEventClock';

import EventRecapPreview from '@/components/EventRecapPreview';
import { setClubGroup, track } from '@/lib/analytics';
import { Button } from '@/components/ui/button';
import {
  CustomAnswer,
  CustomQuestion,
  EventByIdResponse,
  respnseUseState,
} from '@/types/global-Interface';
import axios, { isAxiosError } from 'axios';
import { formatEventDate, ticketRefreshMs } from '@/lib/eventTime';
import EventFeedback from './EventFeedback';
import EventOrganizerTools from './EventOrganizerTools';
import { PLAY_STORE_URL } from '@/lib/playstore';
import { useParams, useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';

import Image from 'next/image';
import { asWebp } from '@/lib/images';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import {
  Calendar as CalendarIcon,
  MapPin,
  Globe,
  CheckSquare,
  ScanLine,
  Square,
  AlarmClock,
  Phone,
  Mail,
  Share2,
  Copy,
  Check,
  ChevronRight,
  Menu,
  Sparkles,
  ArrowLeft,
  CreditCard,
  Trophy,
} from 'lucide-react';
import { toast } from 'sonner';
import EventAnnouncements from '../components/eventAnnouncement';
import NoTokenModal from '@/components/modals/remindModal';
import CollegeRegistrationBlockedModal, {
  type CollegeBlockReason,
} from '@/components/modals/CollegeRegistrationBlockedModal';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import AddSpeakerModal from './speakers/AddSpeakerModal';
import AddJudgeModal from './speakers/AddJudgeModal';
import PaymentProofModal from '@/components/PaymentProofModal';
import { Plus, Download, Users, RefreshCw, Pencil, Trash2 } from 'lucide-react';
import { useUpdateJudge } from '@/hooks/useUpdateJudge';
import { useDeleteJudge } from '@/hooks/useDeleteJudge';
import {
  useParticipants,
  downloadParticipantsCSV,
  syncParticipantsCsv,
  InvalidSinceError,
  type Participant,
} from '@/hooks/useParticipants';
import AchievementCelebration from '@/components/AchievementCelebration';
import EventSeoHead from '@/components/EventSeoHead';
import { buildAuthHref } from '@/lib/authReturnTo';
import { isAdminEmail } from '@/lib/zynvoStaff';
import { ErrorState, EventDetailSkeleton } from '@/components/feedback';
import TeamSection from './components/TeamSection';
import RichDescription from '@/components/RichDescription';
import EventTagChips from '@/components/EventTagChips';
import { descriptionToPlainText } from '@/lib/richDescription';
import EventTicketPanel from '@/components/EventTicketPanel';
import RegistrationOpensSoon from '@/components/RegistrationOpensSoon';
import { getSafeErrorMessage } from '@/lib/safe-error';
import EventEditModal from '../components/EventEditModal';
import { useSchedule } from '@/hooks/useSchedule';
import { eventShareUrl } from '@/lib/eventLinks';
import { eventReferralCodes } from '@/lib/eventReferrals';
import { EventReferralPanel, usePersonalReferral } from './EventReferralPanel';
import EventReferralInsights from './queue/EventReferralInsights';
import PublicReferralLeaderboard, { publicReferralKey } from './PublicReferralLeaderboard';
import {
  getScheduleStats,
  ScheduleDayPicker,
  ScheduleEmptyState,
  ScheduleSessionTimeline,
} from './components/schedule';
import AttendeesTable from './components/AttendeesTable';

interface Speaker {
  id: number;
  email: string;
  name: string;
  profilePic: string | null;
  about: string;
  eventId: string;
}

interface SpeakerResponse {
  msg: string;
  speakers: Speaker[];
}

interface Judge {
  id: string;
  name: string;
  achievement: string;
  description: string;
  eventId: string;
}

interface JudgesResponse {
  msg: string;
  data: Judge[];
}

const Eventid = () => {
  const eventNow = useEventClock();
  const params = useParams();
  const id = params.id as string;

  const [withdrawing, setWithdrawing] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState<string>('');

  const [data, setData] = useState<
    respnseUseState & { attendeesCount?: number; templateDetails?: Details }
  >({
    EventName: '',
    description: '',
    EventMode: '',
    startDate: '',
    endDate: '',
    prizes: '',
    contactEmail: '',
    contactPhone: '',
    university: '',
    venue: '',
    collegeStudentsOnly: false,
    applicationStatus: 'open',
    posterUrl: '',
    eventHeader: '',
    whatsappLink: '',
    eventWebsite: '',
    form: '',
    isPaidEvent: false,
    acceptanceBased: false,
    paymentQRCode: '',
    paymentAmount: 0,
    maxParticipants: undefined,
    attendeesCount: 0,
    customQuestions: [],
  });
  const router = useRouter();
  const eventInvitePath = `/events/${id}`;
  const signupEventHref = buildAuthHref('/auth/signup', eventInvitePath);
  const signinEventHref = buildAuthHref('/auth/signin', eventInvitePath);

  const [forkedUpId, setForkedUpId] = useState<string | null>(null);
  const [eventTeamSize, setEventTeamSize] = useState<number>(1);
  const [rawEvent, setRawEvent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [fetchNonce, setFetchNonce] = useState(0);
  const [isRegistering, setIsRegistering] = useState(false);
  const [hasConfirmedExternalForm, setHasConfirmedExternalForm] =
    useState(false);
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCustomQuestionsModal, setShowCustomQuestionsModal] =
    useState(false);
  const [pendingCustomAnswers, setPendingCustomAnswers] = useState<
    CustomAnswer[]
  >([]);
  const [customQuestionsForm, setCustomQuestionsForm] = useState<
    Record<string, string>
  >({});
  const [token, setToken] = useState<string | null>(null);
  const personalReferral = usePersonalReferral(id, token, rawEvent?.id === id && !rawEvent?.coreTeamOnly);
  const { data: referral } = personalReferral;
  const [registrationNotice, setRegistrationNotice] = useState<string | null>(
    null
  );
  const [isLobbyModalOpen, setIsLobbyModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'speakers'
    | 'schedule'
    | 'gallery'
    | 'announcement'
    | 'attendees'
    | 'referrals'
  >('overview');
  const referralTabRef = useRef<HTMLDivElement>(null);
  const focusReferralTab = useRef(false);
  useEffect(() => {
    if (activeTab !== 'referrals' || !focusReferralTab.current) return;
    focusReferralTab.current = false;
    referralTabRef.current?.focus();
  }, [activeTab]);
  const [signedin, setSignedin] = useState<boolean>(false);
  const [userAttendedEventIds, setUserAttendedEventIds] = useState<string[]>(
    []
  );
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [hasTokenForModal, setHasTokenForModal] = useState(false);
  const [isAddSpeakerModalOpen, setIsAddSpeakerModalOpen] = useState(false);
  const [isAddJudgeModalOpen, setIsAddJudgeModalOpen] = useState(false);
  const [editingJudge, setEditingJudge] = useState<{
    id: string;
    name: string;
    description: string;
    achievement: string;
  } | null>(null);
  const updateJudgeMutation = useUpdateJudge();
  const deleteJudgeMutation = useDeleteJudge();
  const [isFounder, setIsFounder] = useState(false);
  // Zynvo staff get the attendee tools (list, sync, CSV) on every event; the
  // backend participants route already allows them.
  const canViewAttendees = isFounder || isAdminEmail(currentUser?.email);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [userDataLoaded, setUserDataLoaded] = useState(false);
  // Bumped after registering so the new pass id is fetched without a reload.
  const [userRefreshNonce, setUserRefreshNonce] = useState(0);
  const [activeDay, setActiveDay] = useState(1);
  const [eventInviteFullUrl, setEventInviteFullUrl] = useState('');
  const [copiedInviteLink, setCopiedInviteLink] = useState(false);
  const eventPreviewRef = useRef<HTMLDialogElement>(null);
  const inviteLinkInputRef = useRef<HTMLInputElement>(null);
  const { data: schedule = [] } = useSchedule(id, token);
  const { totalSessions } = getScheduleStats(schedule);
  const [collegeBlockModal, setCollegeBlockModal] = useState<{
    open: boolean;
    reason: CollegeBlockReason;
  }>({ open: false, reason: 'mismatch' });

  // 'portrait' = taller than wide, 'landscape' = wider than tall or square
  const [posterOrientation, setPosterOrientation] = useState<'portrait' | 'landscape'>('landscape');
  const handlePosterLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    setPosterOrientation(img.naturalHeight > img.naturalWidth ? 'portrait' : 'landscape');
  };

  // CSV sync state: lastSince (newest joinedAt), etag, last updated time, sync in progress, badge count
  const [csvLastSince, setCsvLastSince] = useState<string | null>(null);
  const [csvEtag, setCsvEtag] = useState<string | null>(null);
  const [lastCsvUpdatedAt, setLastCsvUpdatedAt] = useState<Date | null>(null);
  const [csvSyncInProgress, setCsvSyncInProgress] = useState(false);
  const [csvAppendedCount, setCsvAppendedCount] = useState(0);
  const [syncBackoffMs, setSyncBackoffMs] = useState(0);
  const queryClient = useQueryClient();
  const csvLastSinceRef = useRef(csvLastSince);
  const csvEtagRef = useRef(csvEtag);
  csvLastSinceRef.current = csvLastSince;
  csvEtagRef.current = csvEtag;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      setEventInviteFullUrl(eventShareUrl(id as string));
    } catch {
      setEventInviteFullUrl('');
    }
  }, [id]);

  const runCsvSync = React.useCallback(async () => {
    if (!id || !canViewAttendees) return;
    setCsvSyncInProgress(true);
    const currentLastSince = csvLastSinceRef.current;
    const currentEtag = csvEtagRef.current;
    try {
      const result = await syncParticipantsCsv(
        id,
        currentLastSince,
        currentEtag,
        token
      );
      setCsvLastSince(result.lastSince);
      setCsvEtag(result.etag);
      setLastCsvUpdatedAt(new Date());
      setSyncBackoffMs(0);
      if (result.appended > 0) {
        // A baseline sync returns every participant, not just new arrivals —
        // refresh the list but keep it out of the "N new" badge.
        if (!result.isBaseline) {
          setCsvAppendedCount((c) => c + result.appended);
        }
        queryClient.invalidateQueries({ queryKey: ['participants', id] });
      }
    } catch (err) {
      if (err instanceof InvalidSinceError) {
        setCsvLastSince(null);
        setCsvEtag(null);
        setSyncBackoffMs(0);
        try {
          const result = await syncParticipantsCsv(id, null, null, token);
          setCsvLastSince(result.lastSince);
          setCsvEtag(result.etag);
          setLastCsvUpdatedAt(new Date());
          if (result.appended > 0) {
            if (!result.isBaseline) {
              setCsvAppendedCount((c) => c + result.appended);
            }
            queryClient.invalidateQueries({ queryKey: ['participants', id] });
          }
        } finally {
          setCsvSyncInProgress(false);
        }
        return;
      }
      const is5xx =
        err instanceof Error && /^Server error 5\d\d/.test(err.message);
      if (is5xx) {
        setSyncBackoffMs((prev) => Math.min((prev || 5000) * 1.5, 60000));
        toast.error('Server busy. Retrying with backoff.');
      } else {
        toast.error(getSafeErrorMessage(err, 'Sync failed'));
      }
    } finally {
      setCsvSyncInProgress(false);
    }
  }, [id, canViewAttendees, token, queryClient]);

  useEffect(() => {
    if (activeTab !== 'attendees' || !canViewAttendees || !id) return;
    const intervalMs = Math.max(15000, Math.min(60000, syncBackoffMs || 30000));
    const refreshVisibleAttendees = () => {
      if (document.visibilityState === 'visible') void runCsvSync();
    };
    const initial = setTimeout(refreshVisibleAttendees, 300);
    const poll = setInterval(refreshVisibleAttendees, intervalMs);
    document.addEventListener('visibilitychange', refreshVisibleAttendees);
    return () => {
      clearTimeout(initial);
      clearInterval(poll);
      document.removeEventListener('visibilitychange', refreshVisibleAttendees);
    };
  }, [activeTab, canViewAttendees, id, syncBackoffMs, runCsvSync]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('token');
      const session = sessionStorage.getItem('activeSession');

      if (storedToken) {
        setToken(storedToken);
        setHasTokenForModal(true);
        if (session !== 'true') {
          // Has token but no session - user needs to sign in
          toast('Login required', { id: 'login-required',
            action: {
              label: 'Sign in',
              onClick: () => router.push(signinEventHref),
            },
          });
          return;
        } else {
          setSignedin(true);
        }
      } else {
        setHasTokenForModal(false);
        return;
      }
    }
  }, [router, signinEventHref]);

  // Fetch speakers for this event (used in the Speakers tab)
  const { data: speakersData, isLoading: isSpeakersLoading } =
    useQuery<SpeakerResponse>({
      queryKey: ['speakers', id],
      queryFn: async () => {
        if (!id || !token) throw new Error('Missing id or token');
        const res = await axios.get<SpeakerResponse>(
          `/api/v1/events/getSpeakers?id=${id}`,
          {
            headers: {
              authorization: `Bearer ${token}`,
            },
          }
        );
        return res.data;
      },
      enabled: !!id && !!token,
      staleTime: 5 * 60 * 1000,
    });

  const speakers = speakersData?.speakers || [];

  // Fetch judges for this event
  const { data: judgesData, isLoading: isJudgesLoading } =
    useQuery<JudgesResponse>({
      queryKey: ['judges', id],
      queryFn: async () => {
        if (!id || !token) throw new Error('Missing id or token');
        const res = await axios.get<JudgesResponse>(
          `/api/v1/events/${id}/judges`,
          {
            headers: {
              authorization: `Bearer ${token}`,
            },
          }
        );
        return res.data;
      },
      enabled: !!id && !!token,
      staleTime: 5 * 60 * 1000,
    });

  const judges = judgesData?.data || [];


  const isResolvingAttendeeAccess = signedin && !isFounder && !userDataLoaded;

  // Fetch participants for this event
  const [participantsPage, setParticipantsPage] = useState(1);
  const participantsLimit = 50;
  // Search runs on the server across all attendees; debounce keystrokes and
  // go back to page 1 whenever the query changes.
  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [debouncedAttendeeSearch, setDebouncedAttendeeSearch] = useState('');
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedAttendeeSearch(attendeeSearch.trim());
      setParticipantsPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [attendeeSearch]);
  const {
    data: participantsData,
    isLoading: isParticipantsLoading,
    isFetching: isParticipantsFetching,
    error: participantsError,
  } = useParticipants({
    eventId: id,
    page: participantsPage,
    limit: participantsLimit,
    search: debouncedAttendeeSearch,
    enabled: activeTab === 'attendees' && !!id && canViewAttendees,
    token,
  });

  const participants = participantsData?.data || [];
  const participantsPagination = participantsData?.pagination;
  const participantsTotalAll =
    participantsPagination?.totalAll ?? participantsPagination?.total ?? 0;

  // Check if user is founder
  useEffect(() => {
    if (!id || !token) return;

    async function checkFounderStatus() {
      try {
        const checkFounder = await axios.get<{ msg: string }>(
          `/api/v1/user/isFounder?id=${id}`,
          {
            headers: {
              authorization: `Bearer ${token}`,
            },
          }
        );

        if (
          checkFounder.status === 200 &&
          checkFounder.data.msg === 'identified as founder'
        ) {
          setIsFounder(true);
        } else {
          setIsFounder(false);
        }
      } catch (error) {
        console.error('Error checking founder status:', error);
      }
    }

    checkFounderStatus();
  }, [id, token]);

  useEffect(() => {
    if (schedule.length > 0 && !schedule.some((day) => day.day === activeDay)) {
      setActiveDay(schedule[0].day);
    }
  }, [schedule, activeDay]);

  // Fetch user data and attended events
  useEffect(() => {
    if (!token || !id) {
      setUserDataLoaded(false);
      return;
    }
    const controller = new AbortController();
    const session = { token, id };

    async function fetchUserData() {
      // Only block the UI on the first load, not on the post-registration refresh.
      if (userRefreshNonce === 0) setUserDataLoaded(false);

      try {
        const userResponse = await fetchRegistrationProfile(session.token, session.id, controller.signal);

        if (!controller.signal.aborted && userResponse.data && (userResponse.data as any).user) {
          const userData = (userResponse.data as any).user;
          setCurrentUser(userData);

          // Extract attended event IDs (normalize to string — API may return number)
          if (userData.eventAttended && Array.isArray(userData.eventAttended)) {
            const attendedIds = userData.eventAttended
              .map((attendance: any) => String(attendance?.event?.id ?? ''))
              .filter(Boolean);
            setUserAttendedEventIds(attendedIds);
          }
        }
      } catch (error) {
        if (!controller.signal.aborted) console.error('Error fetching user data:', error);
      } finally {
        if (!controller.signal.aborted) setUserDataLoaded(true);
      }
    }

    fetchUserData();
    return () => controller.abort();
  }, [id, token, userRefreshNonce]);

  useEffect(() => {
    if (!id || !token) return;
    const controller = new AbortController();

    async function fetchEventData() {
      try {
        setIsLoading(true);
        setLoadError(null);
        const res = await axios.get<EventByIdResponse>(
          `/api/v1/events/event/${id}`,
          {
            signal: controller.signal,
            headers: {
              authorization: `Bearer ${token}`,
            },
          }
        );

        if (res && res.status === 200) {
          // Map backend field names to frontend expected names
          // Backend uses: isPaid, qrCodeUrl
          // Frontend expects: isPaidEvent, paymentQRCode
          const isPaid =
            (res.data.response as any).isPaid ??
            res.data.response.isPaidEvent ??
            false;
          const qrCodeUrl =
            (res.data.response as any).qrCodeUrl ||
            res.data.response.paymentQRCode ||
            '';
          const paymentAmount = res.data.response.paymentAmount || 0;
          const acceptanceBased =
            (res.data.response as any).acceptanceBased ?? false;

          console.log('Event data received:', {
            isPaid: (res.data.response as any).isPaid,
            isPaidEvent: res.data.response.isPaidEvent,
            qrCodeUrl: (res.data.response as any).qrCodeUrl,
            paymentQRCode: res.data.response.paymentQRCode,
            paymentAmount: paymentAmount,
            acceptanceBased,
          });

          // If paymentQRCode/qrCodeUrl exists, treat as paid event even if isPaid/isPaidEvent flag is not set
          const hasPaidEvent = isPaid || !!qrCodeUrl;
          const eventResponse = res.data.response as any;

          setRawEvent(eventResponse);
          if (eventResponse.clubId) {
            setClubGroup(eventResponse.clubId, { name: eventResponse.clubName });
          }
          track('event_viewed', {
            event_id: id,
            club_id: eventResponse.clubId ?? null,
            event_mode: eventResponse.EventMode || null,
            event_type: eventResponse.EventType || null,
            is_paid: hasPaidEvent,
            application_status: eventResponse.applicationStatus || 'open',
          });
          setData({
            EventName: eventResponse.EventName || '',
            description: eventResponse.description || '',
            EventMode: eventResponse.EventMode || '',
            EventType: eventResponse.EventType || '',
            templateDetails: eventResponse.templateDetails,
            startDate: eventResponse.startDate || '',
            endDate: eventResponse.endDate || '',
            prizes: eventResponse.prizes || '',
            university: eventResponse.university || '',
            venue:
              eventResponse.Venue || eventResponse.venue || '',
            Venue: eventResponse.Venue || eventResponse.venue || '',
            tagline: eventResponse.tagline || '',
            TeamSize: eventResponse.TeamSize || 1,
            collegeStudentsOnly: eventResponse.collegeStudentsOnly ?? false,
            coreTeamOnly: eventResponse.coreTeamOnly ?? false,
            contactEmail: eventResponse.contactEmail || '',
            contactPhone: eventResponse.contactPhone || '',
            applicationStatus: eventResponse.applicationStatus || 'open',
            applicationStartDate: eventResponse.applicationStartDate || '',
            applicationEndDate: eventResponse.applicationEndDate || '',
            posterUrl:
              eventResponse.posterUrl ||
              eventResponse.eventHeaderImage ||
              '',
            whatsappLink:
              eventResponse.whatsappLink ||
              eventResponse.whatsappGroupLink ||
              eventResponse.whatsapp ||
              eventResponse.link3 ||
              '',
            eventWebsite:
              eventResponse.eventWebsite ||
              eventResponse.EventUrl ||
              eventResponse.website ||
              eventResponse.link1 ||
              '',
            EventUrl: eventResponse.EventUrl || eventResponse.eventWebsite || '',
            form:
              eventResponse.form ||
              eventResponse.registrationForm ||
              eventResponse.Form ||
              eventResponse.link2 ||
              '',
            Form: eventResponse.Form || eventResponse.form || '',
            registrationForm: eventResponse.registrationForm || '',
            link1: eventResponse.link1 || '',
            link2: eventResponse.link2 || '',
            link3: eventResponse.link3 || '',
            isPaidEvent: hasPaidEvent,
            isPaid: hasPaidEvent,
            acceptanceBased,
            paymentQRCode: qrCodeUrl,
            qrCodeUrl,
            paymentAmount: paymentAmount,
            Fees: eventResponse.Fees || String(paymentAmount || ''),
            participationFee: eventResponse.participationFee,
            maxParticipants: eventResponse.maxParticipants,
            attendeesCount: eventResponse._count?.attendees ?? 0,
            customQuestions: eventResponse.customQuestions || [],
          });
          // Store TeamSize for team section
          setEventTeamSize(res.data.response.TeamSize || 1);
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Error fetching event data:', error);
        const msg =
          isAxiosError(error) && error.response?.status === 404
            ? 'This event could not be found. It may have been removed or the link is wrong.'
            : 'We could not load this event. Check your connection and try again.';
        setLoadError(msg);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    fetchEventData();
    return () => controller.abort();
  }, [token, id, fetchNonce]);

  const handleDeleteEvent = async () => {
    try {
      await axios.delete(
        `/api/v1/events/event/${id}`,
        { headers: { authorization: `Bearer ${token}` } }
      );
      toast.success('Event deleted successfully');
      router.push('/events');
    } catch (e) {
      console.error(e);
      toast.error('Failed to delete event');
    }
  };

  const canStartRegistration = () => {
    const currentState = getEventRegistrationState(data);
    if (currentState !== 'open' || (isEventFull && data.isPaid)) {
      toast.error(isEventFull && currentState === 'open' ? 'This event is full' : eventRegistrationLabel(currentState));
      return false;
    }
    return true;
  };

  const handleRegistration = async () => {
    if (!canStartRegistration()) return;
    if (!token) {
      toast.error('Please login to register for this event');
      return;
    }

    // Founders/core run the event website, so they skip that confirmation
    // (its checkbox isn't rendered for them).
    if (data.eventWebsite && !hasConfirmedExternalForm && !isFounder) {
      toast.error(
        'Please open the Event Website link above, complete what’s required there, then confirm and click Register.'
      );
      return;
    }

    setRegistrationNotice(null);
    if (isCollegeRestrictionBlocking) {
      if (isCollegeNameMissing) {
        setCollegeBlockModal({ open: true, reason: 'missing' });
      } else if (isCollegeMismatch) {
        setCollegeBlockModal({ open: true, reason: 'mismatch' });
      } else if (isCollegeUnknown) {
        setCollegeBlockModal({ open: true, reason: 'unknown' });
      }
      return;
    }

    if (data.customQuestions?.length) {
      setCustomQuestionsForm({});
      setPendingCustomAnswers([]);
      setShowCustomQuestionsModal(true);
      return;
    }

    await startRegistrationAfterQuestions();
  };

  const startRegistrationAfterQuestions = async (
    customAnswers: CustomAnswer[] = []
  ) => {
    setPendingCustomAnswers(customAnswers);

    // Debug: Log all payment-related data
    console.log('=== Registration Debug ===');
    console.log('data.isPaidEvent:', data.isPaidEvent, typeof data.isPaidEvent);
    console.log(
      'data.paymentQRCode:',
      data.paymentQRCode,
      'length:',
      data.paymentQRCode?.length
    );
    console.log(
      'data.paymentAmount:',
      data.paymentAmount,
      typeof data.paymentAmount
    );
    console.log(
      'Full data object:',
      JSON.stringify(
        {
          isPaidEvent: data.isPaidEvent,
          paymentQRCode: data.paymentQRCode,
          paymentAmount: data.paymentAmount,
        },
        null,
        2
      )
    );

    if (data.customQuestions && data.customQuestions.length > 0) {
      setShowCustomQuestionsModal(true);
      return;
    }

    proceedWithPaymentOrRegistration();
  };

  const proceedWithPaymentOrRegistration = (customAnswers?: CustomAnswer[]) => {
    if (!canStartRegistration()) return;
    // If it's a paid event, show payment modal instead of registering immediately
    // Check multiple indicators: isPaidEvent flag, paymentQRCode, or paymentAmount > 0
    const hasQRCode =
      !!data.paymentQRCode && data.paymentQRCode.trim().length > 0;
    const hasPaymentAmount =
      data.paymentAmount !== undefined &&
      data.paymentAmount !== null &&
      Number(data.paymentAmount) > 0;
    const isPaidEvent =
      Boolean(data.isPaidEvent) || hasQRCode || hasPaymentAmount;

    console.log('Check results:');
    console.log('  Boolean(data.isPaidEvent):', Boolean(data.isPaidEvent));
    console.log('  hasQRCode:', hasQRCode);
    console.log('  hasPaymentAmount:', hasPaymentAmount);
    console.log('  isPaidEvent (final):', isPaidEvent);

    if (isPaidEvent) {
      console.log('✓ Showing payment modal...');
      if (customAnswers) {
        setPendingCustomAnswers(customAnswers);
      }
      setShowPaymentModal(true);
      return;
    }

    console.log('✗ Proceeding with direct registration (free event)');
    // For free events, proceed with registration
    completeRegistration(undefined, customAnswers);
  };

  const handleCustomQuestionsSubmit = () => {
    if (!data.customQuestions) return;

    const answers: CustomAnswer[] = [];

    // Validation
    for (const q of data.customQuestions) {
      const questionId = q.id || '';
      if (!questionId) continue;

      const val = customQuestionsForm[questionId];
      if (q.required && (!val || val.trim() === '')) {
        toast.error(`Please answer the required question: ${q.label}`);
        return;
      }
      if (val && val.trim() !== '') {
        answers.push({ questionId: questionId, answer: val });
      }
    }

    setShowCustomQuestionsModal(false);
    proceedWithPaymentOrRegistration(answers);
  };

  const completeRegistration = async (
    paymentProofUrl?: string,
    customAnswers?: CustomAnswer[]
  ) => {
    if (!canStartRegistration()) return;
    try {
      setIsRegistering(true);
      console.log(
        'completeRegistration called with paymentProofUrl:',
        paymentProofUrl
      );
      const referralCodes = eventReferralCodes(id);
      const bodyData = {
        eventId: id,
        ...(referralCodes.length > 0 && { referralCodes }),
        ...(paymentProofUrl && { paymentProofUrl }),
        ...(customAnswers && customAnswers.length > 0 && { customAnswers }),
      };

      const resp = await axios.post<{
        msg: string;
        ForkedUpId: string | null;
        approvalStatus: string;
        paymentStatus?: string;
      }>(
        `/api/v1/events/registerEvent`,
        bodyData,
        {
          headers: {
            authorization: `Bearer ${token}`,
          },
        }
      );

      setRegistrationStatus(resp.data.approvalStatus || '');
      console.log('Registration response status:', resp.data.approvalStatus);

      if (resp && resp.status === 200) {
        track('event_registered', {
          event_id: id,
          event_mode: data.EventMode || null,
          is_paid: Boolean(data.isPaidEvent ?? data.isPaid),
          approval_status: resp.data.approvalStatus || null,
        });
        console.log('Registration successful');
        setForkedUpId(resp.data.ForkedUpId);
        // Re-read the user so their new pass id shows up in the ticket panel
        setUserRefreshNonce((n) => n + 1);
        // Immediately mark this event as attended so WhatsApp / UI update without full reload
        const sid = String(id);
        setUserAttendedEventIds((prev) =>
          prev.some((x) => String(x) === sid) ? prev : [...prev, sid]
        );
        // Show celebration modal
        if (resp.data.approvalStatus === 'waitlisted') toast.success('You joined the waitlist.');
        else setShowCelebration(true);
        // Show WhatsApp modal after celebration closes if link is available
        if (data.whatsappLink && resp.data.approvalStatus === 'confirmed' && resp.data.paymentStatus !== 'PENDING') {
          setTimeout(() => {
            setShowWhatsappModal(true);
          }, 2500);
        }
      }
    } catch (error) {
      console.error('Registration error:', error);
      const axiosError = error as any;
      track('event_registration_failed', {
        event_id: id,
        status: axiosError?.response?.status ?? null,
        reason: axiosError?.response?.status === 403 ? 'college_mismatch' : 'error',
      });
      if (axiosError?.response?.status === 403) {
        setRegistrationNotice(null);
        setCollegeBlockModal({ open: true, reason: 'mismatch' });
      } else {
        toast.error(
          getSafeErrorMessage(error, 'Registration failed. Please try again.')
        );
      }
    } finally {
      setIsRegistering(false);
    }
  };

  const handlePaymentProofSubmitted = async (proofUrl: string) => {
    setShowPaymentModal(false);
    await completeRegistration(proofUrl, pendingCustomAnswers);
  };

  const handleCopyInviteLink = async () => {
    if (!eventInviteFullUrl) {
      toast.error(
        'Invite link is not ready yet. Please try again in a moment.'
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(eventInviteFullUrl);
      track('event_shared', { event_id: id, method: 'clipboard', source: 'event_page_invite' });
      setCopiedInviteLink(true);
      toast.success('Event invite link copied!');
      setTimeout(() => setCopiedInviteLink(false), 2000);
    } catch {
      inviteLinkInputRef.current?.focus();
      inviteLinkInputRef.current?.select();
      toast.error('Copy failed. Select the invite link and copy it manually.');
    }
  };

  // Helper: user is registered — compare ids as strings (params vs API types differ)
  async function withdrawRegistration() {
    if (!window.confirm('Withdraw this registration and release your place?')) return;
    setWithdrawing(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/v1/events/unregister/' + id, {
        method: 'DELETE', headers: { Authorization: 'Bearer ' + token },
      });
      if (!response.ok) throw new Error('Could not withdraw your registration.');
      setUserAttendedEventIds(items => items.filter(eventId => String(eventId) !== String(id)));
      setRegistrationStatus('');
      setForkedUpId(null);
      setUserRefreshNonce(n => n + 1);
      toast.success('Registration withdrawn.');
    } catch {
      toast.error('Could not withdraw your registration.');
    } finally {
      setWithdrawing(false);
    }
  }
  const isUserAttendingEvent = (): boolean => {
    if (!id) return false;
    const sid = String(id);
    return userAttendedEventIds.some((eid) => String(eid) === sid);
  };
  // The signed-in student's pass for this event (same source as the dashboard)
  const myPassId: string | null = (() => {
    if (!id || !Array.isArray(currentUser?.eventAttended)) return null;
    const mine = currentUser.eventAttended.find(
      (a: any) => String(a?.event?.id ?? '') === String(id)
    );
    return mine?.uniquePassId ?? mine?.passId ?? null;
  })();
  // Approval/payment of that pass; the QR only shows once both clear.
  const myRegistration: { approvalStatus?: string | null; paymentStatus?: string | null } = (() => {
    if (!id || !Array.isArray(currentUser?.eventAttended)) return {};
    const mine = currentUser.eventAttended.find(
      (a: any) => String(a?.event?.id ?? '') === String(id)
    );
    return mine ? { approvalStatus: mine.approvalStatus, paymentStatus: mine.paymentStatus } : {};
  })();
  // null = not scanned yet; undefined = the server didn't return the field
  const myCheckedInAt: string | null | undefined = (() => {
    if (!id || !Array.isArray(currentUser?.eventAttended)) return undefined;
    const mine = currentUser.eventAttended.find(
      (a: any) => String(a?.event?.id ?? '') === String(id)
    );
    if (!mine || !('checkedInAt' in mine)) return undefined;
    return mine.checkedInAt ?? null;
  })();
  const formatDateRange = (start?: string, end?: string) => {
    const from = formatEventDate(start);
    const to = formatEventDate(end);
    return from && to && from !== to ? from + ' \u2192 ' + to : from || to || 'TBD';
  };

  const isOnline = useMemo(
    () => (data?.EventMode || '').toLowerCase().includes('online'),
    [data.EventMode]
  );

  const displayLocation = useMemo(
    () => data.venue || (isOnline ? 'Online' : data.university),
    [data.venue, data.university, isOnline]
  );

  const registrationState = getEventRegistrationState(data, eventNow);
  const isEventEnded = registrationState === 'ended';
  const cancelled = data.applicationStatus === 'cancelled';

  const refreshMs = ticketRefreshMs(data.startDate, eventNow);
  useEffect(() => {
    if (!token || !myPassId || myCheckedInAt !== null || isEventEnded) return;
    const refresh = () => {
      if (document.visibilityState === 'visible') {
        setUserRefreshNonce((n) => n + 1);
      }
    };
    const timer = setInterval(refresh, refreshMs);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [token, myPassId, myCheckedInAt, isEventEnded, refreshMs]);

  const normalizedUserCollege = useMemo(
    () => (currentUser?.collegeName || '').trim().toLowerCase(),
    [currentUser?.collegeName]
  );

  const normalizedEventUniversity = useMemo(
    () => (data.university || '').trim().toLowerCase(),
    [data.university]
  );

  const isCollegeRestricted = useMemo(
    () => Boolean(data.collegeStudentsOnly),
    [data.collegeStudentsOnly]
  );

  const isCollegeNameMissing = isCollegeRestricted && !normalizedUserCollege;
  const isCollegeMismatch =
    isCollegeRestricted &&
    !!normalizedUserCollege &&
    !!normalizedEventUniversity &&
    normalizedUserCollege !== normalizedEventUniversity;
  const isCollegeUnknown =
    isCollegeRestricted &&
    !!normalizedUserCollege &&
    !normalizedEventUniversity;

  const isCollegeRestrictionBlocking =
    isCollegeNameMissing || isCollegeMismatch || isCollegeUnknown;

  const isEventFull = useMemo(() => {
    return (
      !!data.maxParticipants &&
      (data.attendeesCount ?? 0) >= data.maxParticipants
    );
  }, [data.maxParticipants, data.attendeesCount]);

  // Check if registration is disabled (event ended or applications closed or full)
  /** Ended / closed only — college rules are handled on click (modal), so wrong-college users can tap Register. */
  const isRegistrationDisabled = useMemo(() => {
    return registrationState !== 'open' || (isEventFull && Boolean(data.isPaid));
  }, [registrationState, isEventFull, data.isPaid]);

  const googleCalendarHref = useMemo(() => {
    // Build a Google Calendar event URL (best-effort if dates exist)
    const toGoogleDate = (iso?: string) => {
      if (!iso) return '';
      const d = new Date(iso);
      // YYYYMMDDTHHMMSSZ
      const pad = (n: number) => `${n}`.padStart(2, '0');
      const yyyy = d.getUTCFullYear();
      const MM = pad(d.getUTCMonth() + 1);
      const dd = pad(d.getUTCDate());
      const hh = pad(d.getUTCHours());
      const mm = pad(d.getUTCMinutes());
      const ss = pad(d.getUTCSeconds());
      return `${yyyy}${MM}${dd}T${hh}${mm}${ss}Z`;
    };

    const start = toGoogleDate(data.startDate);
    const end = toGoogleDate(data.endDate || data.startDate);
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: data.EventName || 'Event',
      details: descriptionToPlainText(data.description || ''),
      location: displayLocation,
    });
    if (start && end) {
      params.set('dates', `${start}/${end}`);
    }
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }, [
    data.EventName,
    data.description,
    displayLocation,
    data.startDate,
    data.endDate,
  ]);

  if (isLoading) {
    return <EventDetailSkeleton />;
  }

  if (loadError) {
    return (
      <div className="text-white flex min-h-[60vh] flex-col items-center justify-center py-12">
        <ErrorState
          title="Unable to load event"
          message={loadError}
          onRetry={() => {
            setIsLoading(true);
            setLoadError(null);
            setFetchNonce((n) => n + 1);
          }}
        />
        <Link
          href="/events"
          className="mt-8 inline-flex items-center gap-2 text-yellow-400 hover:text-yellow-300 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all events
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full text-white">
      <EventSeoHead
        eventName={data.EventName}
        collegeName={data.university}
        eventType={data.EventMode}
        description={descriptionToPlainText(data.description || '')}
        startDate={data.startDate}
        endDate={data.endDate}
        eventMode={data.EventMode}
        posterUrl={data.posterUrl}
        eventUrl={data.eventWebsite}
        venue={displayLocation}
        prizes={data.prizes}
        contactEmail={data.contactEmail}
        pageUrl={
          typeof window !== 'undefined' ? window.location.href : undefined
        }
      />
      <Breadcrumbs
        items={[
          { name: 'Home', path: '/' },
          { name: 'Events', path: '/events' },
          {
            name: data.EventName || 'Event',
            path: '/events/' + String(params.id || ''),
          },
        ]}
      />
      {/* Back Button */}
      <Link
        href="/events"
        className="mb-5 mt-3 inline-flex items-center gap-1.5 text-sm text-zinc-400 transition-colors hover:text-zinc-100"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Events</span>
      </Link>

      {/* Hero — framed panel for clearer hierarchy on dark bg */}
      <section className="mb-8">
        <div className="app-card overflow-hidden">
          {/* Poster — adapts to orientation: portraits centered at natural width, landscapes fill full width */}
          {data.posterUrl && (
            <div className={`w-full bg-app-bg flex items-center justify-center border-b border-app-border ${posterOrientation === 'landscape' ? '' : 'py-4'}`}>
              <img
                src={asWebp(data.posterUrl)}
                alt={`${data.EventName || 'Event'} poster`}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                onLoad={handlePosterLoad}
                className={
                  posterOrientation === 'landscape'
                    ? 'w-full max-h-[480px] object-contain block'
                    : 'max-h-[560px] w-auto max-w-full object-contain block rounded-lg'
                }
              />
            </div>
          )}
          <div className="p-4 sm:p-6 md:p-8">
            <div className="space-y-4">
            {/* Event Info */}
            <div className="space-y-4">
              <div>
                <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight text-zinc-50 md:text-4xl">
                  {data.EventName || 'Event Title'}
                </h1>
                {cancelled && <p role="status" className="mt-3 text-sm font-semibold text-red-300">This event was cancelled.</p>}
                <EventTagChips tags={rawEvent?.tags} className="mt-3" />
              </div>

              {/* Event Meta Chips */}
              <div className="flex flex-wrap gap-2 md:gap-3 text-xs md:text-sm mt-2">
                <div className="inline-flex items-center gap-2 rounded-md border border-app-border bg-app-raised px-3 py-1.5 text-zinc-200">
                  <CalendarIcon className="w-3 h-3 md:w-4 md:h-4 text-zinc-500 shrink-0" />
                  <span>{formatDateRange(data.startDate, data.endDate)}</span>
                </div>
                {displayLocation &&
                  !(isOnline && displayLocation.trim().toLowerCase() === 'online') && (
                  <div className="inline-flex items-center gap-2 rounded-md border border-app-border bg-app-raised px-3 py-1.5 text-zinc-200 max-w-full min-w-0">
                    <MapPin className="w-3 h-3 md:w-4 md:h-4 text-zinc-500 shrink-0" />
                    <span className="truncate">{displayLocation}</span>
                  </div>
                )}
                <div className="inline-flex items-center gap-2 rounded-md border border-app-border bg-app-raised px-3 py-1.5 text-zinc-200">
                  {isOnline ? (
                    <Globe className="w-3 h-3 md:w-4 md:h-4 text-zinc-500" />
                  ) : (
                    <Square className="w-3 h-3 md:w-4 md:h-4 text-zinc-500" />
                  )}
                  <span>
                    {isOnline ? 'Online' : data.EventMode || 'Mode TBA'}
                  </span>
                </div>
                <div
                  className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 border text-xs md:text-sm ${
                    registrationState === 'open'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                      : 'border-red-500/30 bg-red-500/10 text-red-300'
                  }`}
                >
                  {registrationState === 'open' && (
                    <CheckSquare className="w-3 h-3" />
                  )}
                  <span>
                    {eventRegistrationLabel(registrationState)}
                  </span>
                </div>
              </div>

              {/* Payment Info for Paid Events */}
              {data.isPaidEvent && (
                <div className="bg-yellow-500/10 border border-yellow-500/25 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard className="w-4 h-4 text-yellow-400" />
                    <span className="font-semibold text-yellow-300">
                      Payment Required
                    </span>
                  </div>
                  <p className="text-sm text-zinc-300">
                    This is a paid event. After clicking register, you'll need
                    to scan the QR code and upload your payment screenshot.
                  </p>
                  <p className="text-sm font-semibold text-yellow-300 mt-2">
                    Amount: ₹{data.paymentAmount}
                  </p>
                </div>
              )}

              {/* Event Website — top card when organizer added one */}
              {data.eventWebsite && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 space-y-3">
                  <div className="flex items-start gap-2">
                    <Globe className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-2 min-w-0">
                      <p className="text-sm font-semibold text-amber-200">
                        Event Website
                      </p>
                      {!isUserAttendingEvent() && !isFounder ? (
                        <>
                          <p className="text-sm text-zinc-300 leading-relaxed">
                            Filling out the form / details on this Event Website
                            is{' '}
                            <span className="text-amber-200 font-medium">
                              mandatory
                            </span>{' '}
                            for a successful registration. Complete it first,
                            then click Register on Zynvo. After that, join the
                            WhatsApp group.
                          </p>
                          <ol className="list-decimal list-inside text-xs text-zinc-400 space-y-1">
                            <li>
                              Open the Event Website and fill what’s required
                            </li>
                            <li>
                              Click Register on Zynvo to complete registration
                            </li>
                            <li>Join the WhatsApp group when prompted</li>
                          </ol>
                        </>
                      ) : (
                        <p className="text-sm text-zinc-300 leading-relaxed">
                          Visit the official event website for more information.
                        </p>
                      )}
                      <a
                        href={data.eventWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-2 bg-yellow-400 hover:bg-yellow-500 text-black rounded-lg text-sm font-medium transition-colors"
                      >
                        <span>Visit Website</span>
                        <ChevronRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                  {signedin && !isUserAttendingEvent() && !isFounder && (
                    <label className="flex items-start gap-2 cursor-pointer select-none pt-1 border-t border-amber-500/20">
                      <input
                        type="checkbox"
                        checked={hasConfirmedExternalForm}
                        onChange={(e) =>
                          setHasConfirmedExternalForm(e.target.checked)
                        }
                        className="mt-1 h-4 w-4 rounded border-gray-600 bg-app-raised text-yellow-500 focus:ring-yellow-500"
                      />
                      <span className="text-sm text-zinc-200">
                        I have filled out the form on the Event Website above
                      </span>
                    </label>
                  )}
                </div>
              )}

              {data.coreTeamOnly && (
                <p className="text-sm text-amber-300">Registration is limited to the hosting club’s founder and core team.</p>
              )}
              {/* Action Buttons — stack on narrow screens */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-2">
                {isFounder && (
                  <>
                    <Button
                      onClick={() => router.push("/events/" + id + "/queue")}
                      className="min-h-11 rounded-lg px-5 py-2.5 font-bold bg-yellow-500 hover:bg-yellow-400 text-black w-full sm:w-auto flex items-center justify-center gap-2"
                    >
                      <CheckSquare className="w-4 h-4" />
                      {data.acceptanceBased ? 'Approvals & Insights' : 'Event Insights'}
                    </Button>
                    <Button
                      onClick={() => router.push(`/events/${id}/check-in`)}
                      className="min-h-11 rounded-lg px-5 py-2.5 font-medium bg-emerald-600 hover:bg-emerald-700 text-white w-full sm:w-auto flex items-center justify-center gap-2"
                    >
                      <ScanLine className="w-4 h-4" />
                      Scan Check-in
                    </Button>
                    <Button
                      onClick={() => setIsEditModalOpen(true)}
                      className="min-h-11 rounded-lg px-5 py-2.5 font-medium bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto"
                    >
                      Edit Event
                    </Button>
                    <Button
                      onClick={() => {
                        if (
                          confirm(
                            'Are you sure you want to delete this event? This action cannot be undone.'
                          )
                        ) {
                          handleDeleteEvent();
                        }
                      }}
                      className="min-h-11 rounded-lg px-5 py-2.5 font-medium bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto"
                    >
                      Delete Event
                    </Button>
                  </>
                )}
                {registrationState === 'not-open' &&
                !(signedin && isUserAttendingEvent()) ? (
                  <RegistrationOpensSoon
                    eventId={String(id)}
                    applicationStartDate={data.applicationStartDate}
                    token={signedin ? token : null}
                    now={eventNow}
                    onSignIn={() => setIsAuthModalOpen(true)}
                  />
                ) : signedin ? (
                  isUserAttendingEvent() ? (
                    <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-lg font-medium">
                      <CheckSquare className="w-4 h-4" />
                      <span>
                        {cancelled ? 'Event cancelled' : (myRegistration.approvalStatus || registrationStatus) === 'waitlisted'
                          ? 'On the waitlist'
                          : (myRegistration.approvalStatus || registrationStatus) === 'pending'
                            ? 'Awaiting approval'
                            : (myRegistration.approvalStatus || registrationStatus) === 'rejected'
                              ? 'Registration declined'
                              : 'Registered'}
                      </span>
                    </div>
                  ) : (
                    <>
                      <Button
                        onClick={handleRegistration}
                        disabled={
                          isRegistering ||
                          isRegistrationDisabled ||
                          (!!data.eventWebsite && !hasConfirmedExternalForm && !isFounder)
                        }
                        className={`min-h-11 w-full sm:w-auto rounded-lg px-5 py-2.5 font-medium ${
                          isRegistering ||
                          isRegistrationDisabled ||
                          (!!data.eventWebsite && !hasConfirmedExternalForm && !isFounder)
                            ? 'bg-gray-300 text-zinc-500 cursor-not-allowed'
                            : 'bg-amber-900 hover:bg-amber-950 text-yellow-200'
                        }`}
                      >
                        {isRegistering
                          ? 'Registering...'
                          : isEventEnded
                            ? 'Event Ended'
                            : isEventFull
                              ? data.isPaid ? 'Event Full' : 'Join Waitlist'
                              : registrationState !== 'open'
                                ? eventRegistrationLabel(registrationState)
                              : data.eventWebsite && !hasConfirmedExternalForm && !isFounder
                                ? 'Visit Event Website first, then Register'
                                : 'Register Now'}
                      </Button>
                      {data.maxParticipants && (
                        <div className="flex items-center gap-2 text-sm text-zinc-300 bg-app-surface/60 px-4 py-2 border border-app-border rounded-lg">
                          <span className="font-semibold text-yellow-400">
                            Capacity:
                          </span>
                          <span>
                            {data.attendeesCount} / {data.maxParticipants}{' '}
                            registered
                          </span>
                        </div>
                      )}
                      {isEventEnded && (
                        <p className="text-xs text-red-700">
                          This event has already ended
                        </p>
                      )}
                      {/* {isCollegeRestricted && data.university && (
                          // <p className="text-sm text-zinc-300 max-w-xl">
                          //   Organizer college:{' '}
                          //   <span className="text-yellow-300">{data.university}</span>
                          //   <span className="text-zinc-400">
                          //     {' '}
                          //     · Limited to students of this college
                          //   </span>
                          // </p>
                        )} */}
                      {isCollegeNameMissing && (
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-300">
                          <span>
                            Tap Register to add your college in the prompt, or
                            update your profile first.
                          </span>
                          <Button
                            onClick={() => router.push('/dashboard')}
                            className="bg-amber-900 hover:bg-amber-950 text-yellow-200 px-3 py-1 text-xs"
                          >
                            Complete profile
                          </Button>
                        </div>
                      )}
                      {!isCollegeRestrictionBlocking && registrationNotice && (
                        <p className="text-xs text-red-700">
                          {registrationNotice}
                        </p>
                      )}
                    </>
                  )
                ) : (
                  <Button
                    onClick={() => setIsAuthModalOpen(true)}
                    className="min-h-11 rounded-lg px-5 py-2.5 font-medium bg-amber-900 hover:bg-amber-950 text-yellow-200 w-full sm:w-auto"
                  >
                    {hasTokenForModal
                      ? 'Sign in to Register'
                      : 'Sign up to Register'}
                  </Button>
                )}

                <a
                  href={googleCalendarHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 bg-app-surface border border-app-border hover:border-yellow-400/50 text-white transition-colors w-full sm:w-auto"
                >
                  <CalendarIcon className="w-4 h-4" />
                  <span>Add to Calendar</span>
                </a>
              </div>

              <div className="app-card max-w-2xl p-3.5">
                <div className="mb-2 flex items-center gap-2 text-xs font-medium text-zinc-300">
                  <Share2 className="h-3.5 w-3.5 text-zinc-500" />
                  Invite link
                </div>
                <div className="flex overflow-hidden rounded-lg border border-app-border bg-app-bg">
                  <input
                    ref={inviteLinkInputRef}
                    readOnly
                    value={eventInviteFullUrl}
                    onClick={(e) => e.currentTarget.select()}
                    onFocus={(e) => e.currentTarget.select()}
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-zinc-200 outline-none"
                    aria-label="Event invite link"
                  />
                  <button
                    type="button"
                    onClick={handleCopyInviteLink}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 border-l border-app-border bg-app-raised px-3 py-2 text-xs font-medium text-zinc-100 transition-colors hover:bg-zinc-800"
                    title="Copy event invite link"
                  >
                    {copiedInviteLink ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedInviteLink ? 'Copied' : 'Copy'}
                  </button>
                </div>
                {copiedInviteLink ? (
                  <p className="mt-2 text-xs text-emerald-300">
                    Invite link copied to clipboard.
                  </p>
                ) : (
                  <p className="mt-2 text-xs text-zinc-500">
                    Anyone with this link can view the event and sign in to register.
                  </p>
                )}
              </div>

              {/* Success notice */}
              {forkedUpId && !cancelled && (
                <div className="mt-4 p-4 bg-emerald-50 border border-emerald-700 rounded-lg">
                  <p className="text-emerald-900 font-medium mb-1 text-sm">
                    Registration Successful! 🎉
                  </p>
                  <p className="text-emerald-800 text-sm">
                    Get your pass on{' '}
                    <a
                      href={`https://www.zynvosocial.com/ticket/${forkedUpId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-700 hover:text-emerald-900 underline font-medium"
                    >
                      Zynced It
                    </a>
                    .
                  </p>
                </div>
              )}

              {!cancelled && <StreamCard id={id} access={[signedin, registrationStatus, myRegistration.approvalStatus, myRegistration.paymentStatus, isUserAttendingEvent()].join('-')} />}

              {/* Ticket — only for registered students who have a pass */}
              {signedin && isUserAttendingEvent() && myPassId && (
                <EventTicketPanel
                  eventName={data.EventName}
                  startDate={data.startDate}
                  endDate={data.endDate}
                  clubName={rawEvent?.clubName || ''}
                  collegeName={data.university || currentUser?.collegeName || ''}
                  passId={String(myPassId)}
                  attendeeName={currentUser?.name || undefined}
                  attendeeCollege={currentUser?.collegeName || undefined}
                  attendeeAvatar={currentUser?.profileAvatar || undefined}
                  checkedInAt={myCheckedInAt}
                  approvalStatus={cancelled ? 'cancelled' : myRegistration.approvalStatus}
                  paymentStatus={myRegistration.paymentStatus}
                />
              )}

              {/* WhatsApp — hero left column, aligned with poster row */}
              {!cancelled && data.whatsappLink && isUserAttendingEvent() && ['approved', 'confirmed'].includes(myRegistration.approvalStatus || registrationStatus) && (
                <div className="mt-4 p-4 bg-app-raised border border-app-border rounded-lg">
                  <div className="flex items-start gap-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 32 32"
                      className="text-yellow-400 w-5 h-5 shrink-0 fill-current"
                    >
                      <path d="M16.001 3C9.372 3 4 8.372 4 15c0 2.385.699 4.607 1.898 6.48L4 29l7.722-1.867A11.93 11.93 0 0016.001 27C22.63 27 28 21.628 28 15S22.63 3 16.001 3zm0 21.6c-1.98 0-3.84-.58-5.4-1.58l-.38-.24-4.58 1.1 1.22-4.46-.26-.4A9.58 9.58 0 016.4 15c0-5.3 4.3-9.6 9.6-9.6s9.6 4.3 9.6 9.6-4.3 9.6-9.6 9.6zm5.28-7.2c-.29-.14-1.7-.84-1.96-.94-.26-.1-.45-.14-.64.14-.19.29-.73.94-.9 1.13-.16.19-.33.21-.62.07-.29-.14-1.22-.45-2.33-1.43-.86-.76-1.44-1.7-1.61-1.99-.17-.29-.02-.44.12-.58.12-.12.29-.33.43-.5.14-.17.19-.29.29-.48.1-.19.05-.36-.02-.5-.07-.14-.64-1.54-.88-2.11-.23-.56-.47-.48-.64-.49h-.55c-.19 0-.5.07-.76.36-.26.29-1 1-.98 2.44.02 1.44 1.04 2.83 1.18 3.03.14.19 2.03 3.1 4.92 4.34.69.3 1.23.48 1.65.61.69.22 1.31.19 1.8.12.55-.08 1.7-.69 1.94-1.36.24-.67.24-1.25.17-1.36-.07-.1-.26-.17-.55-.31z" />
                    </svg>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-white text-sm mb-1">
                        Join the WhatsApp group
                      </h3>
                      <p className="text-zinc-300 text-sm mb-3">
                        Stay updated and connect with other participants.
                      </p>
                      <a
                        href={data.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black rounded-lg text-sm font-medium transition-colors"
                      >
                        <span>Open WhatsApp</span>
                        <ChevronRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Team Section — only for team events after registration */}
              {!cancelled && isUserAttendingEvent() && eventTeamSize > 1 && ['approved', 'confirmed'].includes(myRegistration.approvalStatus || registrationStatus) && (
                <TeamSection
                  eventId={id}
                  token={token}
                  teamSize={eventTeamSize}
                />
              )}
            </div>
          </div>
          </div>
        </div>
      </section>

      {/* Tabs Navigation */}
      <div className="sticky top-0 z-30 -mx-4 mb-6 border-b border-app-border bg-app-bg/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 md:-mx-8 md:px-8">
        <div role="tablist" aria-label="Event sections" className="app-tabs max-w-full overflow-x-auto scrollbar-hide">
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'referrals', label: 'Referrals' },
              { id: 'speakers', label: 'Speakers & Judges' },
              { id: 'schedule', label: 'Schedule' },
              { id: 'gallery', label: 'Gallery' },
              { id: 'announcement', label: 'Announcements' },
              { id: 'attendees', label: 'Attendees' },
              { id: 'lobby', label: 'Lobby' },
            ] as const
          )
            .filter(t => t.id !== 'referrals' || (signedin && !data.coreTeamOnly))
            .filter(t => t.id !== 'lobby' || rawEvent?.chatEnabled !== false)
            .map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={t.id === 'referrals' ? 'event-referrals-tab' : undefined}
              aria-controls={t.id === 'referrals' ? 'event-referrals-panel' : undefined}
              aria-selected={t.id === 'lobby' ? isLobbyModalOpen : activeTab === t.id}
              onClick={() => {
                if (t.id === 'lobby') {
                  setIsLobbyModalOpen(true);
                  return;
                }
                setActiveTab(t.id);
              }}
              className="app-tab shrink-0"
            >
              {t.label}
            </button>
          ))}
          {!cancelled && eventTeamSize > 1 && <ProfileAppPrompt team />}
        </div>
      </div>

      {isLobbyModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lobby-download-title"
          onClick={() => setIsLobbyModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-yellow-400/30 bg-app-surface p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="inline-flex items-center rounded-full bg-yellow-400/15 px-3 py-1 text-xs font-semibold text-yellow-300">
              Event Lobby
            </span>
            <h3 id="lobby-download-title" className="mt-3 text-xl font-bold text-white">
              Download the Zynvo app to chat
            </h3>
            <p className="mt-2 text-sm text-zinc-300">
              Join the Event Lobby on mobile to chat with registered attendees, organisers, and club founders.
            </p>
            <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-app-download
                className="inline-flex flex-1 items-center justify-center rounded-xl bg-yellow-400 px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-yellow-300"
              >
                Download on Google Play
              </a>
              <button
                type="button"
                onClick={() => setIsLobbyModalOpen(false)}
                className="rounded-xl border border-app-border px-4 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-white/5"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <EventEditModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        eventId={id as string}
        eventData={rawEvent || data}
        onUpdateSuccess={() => {
          setFetchNonce((n) => n + 1);
        }}
      />

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'referrals' && token && !data.coreTeamOnly && (
            <div ref={referralTabRef} tabIndex={-1} role="tabpanel" id="event-referrals-panel" aria-labelledby="event-referrals-tab" className="scroll-mt-24 space-y-4 focus:outline-none">
              {referral && (referral.canShare || referral.counts.submitted > 0) ? (
                <EventReferralPanel key={id} eventId={id} title={data.EventName} token={token} referral={referral} />
              ) : personalReferral.isError ? (
                <div className="app-card p-4 text-sm text-zinc-300">
                  Could not load your invite link.{' '}
                  <button type="button" className="font-semibold text-yellow-300 underline" onClick={() => void personalReferral.refetch()}>Try again</button>
                </div>
              ) : personalReferral.isFetching ? (
                <p role="status" className="app-card p-4 text-sm text-zinc-400">Loading referrals…</p>
              ) : referral?.enabled ? (
                <p className="app-card p-4 text-sm text-zinc-300">
                  Invite links are no longer available for this event.
                </p>
              ) : null}
              <PublicReferralLeaderboard eventId={id} />
              <EventReferralInsights
                key={id}
                eventId={id}
                standalone
                onSettingsChange={() => {
                  void personalReferral.refetch();
                  void queryClient.invalidateQueries({ queryKey: publicReferralKey(id) });
                }}
              />
            </div>
          )}
          {activeTab === 'overview' && signedin && <EventOrganizerTools eventId={String(id)} name={data.EventName} ended={isEventEnded}
            onStatus={applicationStatus => setData(current => ({ ...current, applicationStatus }))} />}
          {activeTab === 'overview' && signedin && !cancelled && isUserAttendingEvent() && isEventEnded && <EventFeedback eventId={String(id)} />}
          {activeTab === 'overview' && signedin && !cancelled && isUserAttendingEvent() && !isEventEnded && !data.isPaidEvent && !myCheckedInAt && (
            <button type="button" disabled={withdrawing} onClick={withdrawRegistration} className="text-sm font-medium text-red-300 underline">
              {withdrawing ? 'Withdrawing...' : (myRegistration.approvalStatus || registrationStatus) === 'waitlisted' ? 'Leave waitlist' : 'Withdraw registration'}
            </button>
          )}
          {activeTab === 'overview' && signedin && !cancelled && isUserAttendingEvent() && !isEventEnded && (
            <aside className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
              <p className="text-sm text-amber-100">Get approval updates, waitlist alerts, and event reminders on your phone.</p>
              <a className="font-semibold text-yellow-300 underline" href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">Download Zynvo</a>
            </aside>
          )}
          {activeTab === 'overview' && (
            <div className="app-card p-5 sm:p-6">
              <h2 className="text-xl font-bold text-yellow-400 mb-4">
                About This Event
              </h2>
              <TemplateSummary details={data.templateDetails}/>
              <RichDescription
                text={data.description}
                className="mb-6 text-zinc-300"
                empty={
                  <p className="mb-6 text-zinc-300 leading-relaxed">
                    Event description will be available soon...
                  </p>
                }
              />

              {isEventEnded ? (
                <EventRecapPreview eventId={id} />
              ) : (
                <aside className="mb-6 rounded-xl border border-yellow-400/20 bg-yellow-400/5 p-4">
                  <h3 className="font-semibold text-white">
                    {eventTeamSize > 1 ? 'Who would you team up with?' : 'Meet someone before you go'}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-300">
                    Explore student profiles and find a shared interest to start a conversation.
                  </p>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => eventPreviewRef.current?.showModal()}
                    className="app-btn-primary mt-3"
                  >
                    Find someone to go with
                  </button>
                  <dialog
                    ref={eventPreviewRef}
                    aria-labelledby="event-preview-title"
                    className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-yellow-400/20 bg-app-surface p-6 text-white backdrop:bg-black/75"
                  >
                    <h3 id="event-preview-title" className="text-xl font-semibold">Find someone to go with</h3>
                    <p className="mt-3 text-xs text-zinc-400">Fictional profile example</p>
                    <p className="mt-1 text-sm text-zinc-200">Nisha wants to try a campus event for the first time. She would go if someone else was new too.</p>
                    <p className="mt-3 text-sm text-zinc-300">Explore student profiles and find a shared interest to start a conversation.</p>
                    <a
                      data-app-download="event_overview"
                      href={PLAY_STORE_URL + '&referrer=' + encodeURIComponent('utm_source=zynvo_web&utm_medium=event_overview&utm_campaign=campus_discovery')}
                      className="app-btn-primary mt-3"
                    >
                      Get Zynvo on Google Play
                    </a>
                    <form method="dialog" className="mt-3">
                      <button className="app-btn-secondary">
                        Back to event
                      </button>
                    </form>
                  </dialog>
                </aside>
              )}

              {/* Paid Event Details - Only for Event Founders */}
              {isFounder && data.isPaidEvent && (
                <div className="mb-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <div className="space-y-4">
                    <h3 className="font-semibold text-yellow-400 flex items-center gap-2">
                      <span className="text-lg">💳</span>
                      Payment Details
                    </h3>

                    {/* Payment Amount */}
                    <div className="bg-yellow-900/20 p-3 rounded border border-yellow-500/20">
                      <p className="text-xs text-zinc-400 uppercase tracking-wide mb-1">
                        Payment Amount
                      </p>
                      <p className="text-2xl font-bold text-yellow-400">
                        ₹{data.paymentAmount}
                      </p>
                    </div>

                    {/* QR Code Display */}
                    {data.paymentQRCode ? (
                      <div className="space-y-2">
                        <p className="text-sm text-zinc-300">Payment QR Code</p>
                        <div className="bg-white p-3 rounded-lg inline-block">
                          <img
                            src={data.paymentQRCode}
                            alt="Payment QR Code"
                            className="w-full h-auto block max-w-[200px]"
                          />
                        </div>
                        <a
                          href={data.paymentQRCode}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-xs text-yellow-400 hover:text-yellow-300 transition-colors"
                        >
                          View Full Size
                          <ChevronRight className="w-3 h-3" />
                        </a>
                      </div>
                    ) : (
                      <div className="bg-app-surface/70 p-4 rounded border border-dashed border-app-border-strong text-center">
                        <p className="text-zinc-300 text-sm">
                          QR Code not available
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-app-border">
                <div className="rounded-lg border border-app-border bg-app-surface/70 p-4 space-y-1">
                  <p className="text-xs text-zinc-400 uppercase tracking-wide">
                    Location
                  </p>
                  <p className="text-white">{displayLocation || 'TBD'}</p>
                </div>
                <div className="rounded-lg border border-app-border bg-app-surface/70 p-4 space-y-1">
                  <p className="text-xs text-zinc-400 uppercase tracking-wide">
                    Mode
                  </p>
                  <p className="text-white">{data.EventMode || 'TBD'}</p>
                </div>
                <div className="rounded-lg border border-app-border bg-app-surface/70 p-4 space-y-1">
                  <p className="text-xs text-zinc-400 uppercase tracking-wide">
                    Start Date
                  </p>
                  <p className="text-white">
                    {data.startDate
                      ? new Date(data.startDate).toLocaleDateString()
                      : 'TBD'}
                  </p>
                </div>
                <div className="rounded-lg border border-app-border bg-app-surface/70 p-4 space-y-1">
                  <p className="text-xs text-zinc-400 uppercase tracking-wide">
                    End Date
                  </p>
                  <p className="text-white">
                    {data.endDate
                      ? new Date(data.endDate).toLocaleDateString()
                      : 'TBD'}
                  </p>
                </div>
              </div>

              {/* Prizes & Highlights */}
              {data.prizes && data.prizes.trim().length > 0 && (
                <div className="mt-6 rounded-lg border border-yellow-500/25 bg-yellow-500/10 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                    <h3 className="text-sm font-semibold text-yellow-300 uppercase tracking-wide">
                      Prizes & Highlights
                    </h3>
                  </div>
                  <div className="text-sm text-zinc-200 whitespace-pre-line leading-relaxed">
                    {data.prizes}
                  </div>
                </div>
              )}

              {/* Why you should join */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-lg border border-app-border bg-app-surface/70 p-4 space-y-2">
                  <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-app-border bg-app-raised text-zinc-300">
                    <Trophy className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    Compete & Win
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Show off your skills, build your portfolio and take a shot
                    at exclusive campus-level prizes.
                  </p>
                </div>
                <div className="rounded-lg border border-app-border bg-app-surface/70 p-4 space-y-2">
                  <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-app-border bg-app-raised text-zinc-300">
                    <Users className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    Meet Smart People
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Connect with organisers, speakers and participants from
                    across your campus network.
                  </p>
                </div>
                <div className="rounded-lg border border-app-border bg-app-surface/70 p-4 space-y-2">
                  <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-app-border bg-app-raised text-zinc-300">
                    <AlarmClock className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">
                    Make Memories
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Turn a normal week into something memorable with matches,
                    photos and late-night prep with your friends.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'overview' && rawEvent?.chatEnabled !== false && (
            <section className="mt-6 rounded-lg border border-app-border bg-app-surface p-5">
              <h3 className="font-semibold text-white">Event Lobby</h3>
              <p className="mt-1 text-sm text-zinc-300">Registered for this event? Chat with attendees and organisers in the Zynvo app.</p>
              <a href={PLAY_STORE_URL} data-app-download className="mt-3 inline-block py-2 text-sm font-semibold text-yellow-400">
                Download on Google Play
              </a>
            </section>
          )}

          {activeTab === 'speakers' && (
            <div className="space-y-6">
              {/* Speakers Section */}
              <div className="app-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-yellow-400">
                    Speakers
                  </h2>
                  {isFounder && (
                    <Button
                      onClick={() => setIsAddSpeakerModalOpen(true)}
                      className="px-4 py-2 bg-yellow-400 text-black font-bold rounded-lg hover:bg-yellow-500 transition-all flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Speaker
                    </Button>
                  )}
                </div>

                {isSpeakersLoading ? (
                  <p className="text-zinc-400">Loading speakers...</p>
                ) : speakers.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-zinc-400 mb-4">
                      Speakers will be revealed closer to the event.
                    </p>
                    {isFounder && (
                      <Button
                        onClick={() => setIsAddSpeakerModalOpen(true)}
                        className="px-6 py-3 bg-yellow-400 text-black font-bold rounded-lg hover:bg-yellow-500 transition-all flex items-center gap-2 mx-auto"
                      >
                        <Plus className="w-4 h-4" />
                        Add First Speaker
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {speakers.map((speaker) => (
                      <div
                        key={speaker.id}
                        className="app-card p-4 flex gap-3"
                      >
                        <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-app-raised flex-shrink-0">
                          <Image
                            src={asWebp(
                              speaker.profilePic ||
                                'https://i.pravatar.cc/150?img=11'
                            )}
                            alt={speaker.name ? `${speaker.name}, speaker` : 'Speaker'}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-white truncate">
                            {speaker.name}
                          </h3>
                          <p className="mt-1 text-xs text-zinc-300 line-clamp-2">
                            {speaker.about}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Judges Section */}
              <div className="app-card p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-yellow-400">Judges</h2>
                  {isFounder && (
                    <Button
                      onClick={() => setIsAddJudgeModalOpen(true)}
                      className="px-4 py-2 bg-yellow-400 text-black font-bold rounded-lg hover:bg-yellow-500 transition-all flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Judge
                    </Button>
                  )}
                </div>

                {isJudgesLoading ? (
                  <p className="text-zinc-400">Loading judges...</p>
                ) : judges.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-zinc-400 mb-4">
                      Judges will be revealed closer to the event.
                    </p>
                    {isFounder && (
                      <Button
                        onClick={() => setIsAddJudgeModalOpen(true)}
                        className="px-6 py-3 bg-yellow-400 text-black font-bold rounded-lg hover:bg-yellow-500 transition-all flex items-center gap-2 mx-auto"
                      >
                        <Plus className="w-4 h-4" />
                        Add First Judge
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {judges.map((judge) => (
                      <div
                        key={judge.id}
                        className="group app-card p-4 flex gap-3 relative"
                      >
                        <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-yellow-400/20 to-yellow-600/20 border border-yellow-500/30 flex items-center justify-center flex-shrink-0 text-yellow-400 font-bold text-lg shadow-inner shadow-yellow-500/10">
                          {(judge.name || '')
                            .trim()
                            .split(/\s+/)
                            .map((n: string) => n[0])
                            .join('')
                            .toUpperCase()
                            .slice(0, 2) || 'JD'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-white truncate">
                            {judge.name}
                          </h3>
                          <p className="text-xs text-yellow-400 truncate">
                            {judge.achievement}
                          </p>
                          <p className="mt-1 text-xs text-zinc-300 line-clamp-2">
                            {judge.description}
                          </p>
                        </div>
                        {isFounder && (
                          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() =>
                                setEditingJudge({
                                  id: judge.id,
                                  name: judge.name,
                                  description: judge.description,
                                  achievement: judge.achievement,
                                })
                              }
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-yellow-400 hover:bg-yellow-400/10 transition-colors"
                              title="Edit judge"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() =>
                                deleteJudgeMutation.mutate({
                                  eventId: id as string,
                                  judgeId: judge.id,
                                })
                              }
                              disabled={deleteJudgeMutation.isPending}
                              className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-400/10 transition-colors disabled:opacity-50"
                              title="Remove judge"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'schedule' && (
            <div className="app-card p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-app-border/80 pb-5">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-zinc-500">
                    Timeline
                    {totalSessions > 0 && (
                      <span className="text-zinc-500">
                        · {totalSessions} sessions
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl font-bold text-yellow-400">
                    Event Schedule
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Stay updated with the timeline and venues for all sessions.
                  </p>
                </div>
                {isFounder && (
                  <Link
                    href={`/events/${id}/schedule`}
                    className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-black font-semibold rounded-lg transition-all shadow-lg shadow-yellow-500/10 flex items-center gap-2 text-sm justify-center"
                  >
                    <Plus className="w-4 h-4 text-black" />
                    <span>Manage Schedule</span>
                  </Link>
                )}
              </div>

              {schedule.length > 0 && (
                <ScheduleDayPicker
                  days={schedule}
                  activeDay={activeDay}
                  onDayChange={setActiveDay}
                  className="mb-8"
                />
              )}

              {(() => {
                const currentDayData =
                  schedule.find((d) => d.day === activeDay) || schedule[0];
                const currentSessions = currentDayData?.sessions || [];
                const dayLabel =
                  currentDayData?.name ||
                  (currentDayData?.date
                    ? `Day ${activeDay} · ${currentDayData.date}`
                    : `Day ${activeDay}`);

                if (currentSessions.length === 0) {
                  return (
                    <ScheduleEmptyState
                      dayLabel={dayLabel}
                      isFounder={isFounder}
                      manageHref={`/events/${id}/schedule`}
                    />
                  );
                }

                return (
                  <ScheduleSessionTimeline
                    sessions={currentSessions}
                    showDescriptionInline
                  />
                );
              })()}
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="app-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-yellow-400">Gallery</h2>
                <a
                  href={`/events/${id}/gallery`}
                  className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg transition-colors inline-flex items-center gap-2"
                >
                  <span>View Gallery</span>
                  <ChevronRight className="w-4 h-4" />
                </a>
              </div>
              <p className="text-zinc-400">
                Click "View Gallery" to see photos and media from the event.
              </p>
            </div>
          )}

          {activeTab === 'announcement' && (
            <div className="app-card p-6">
              <h2 className="text-xl font-bold text-yellow-400 mb-4">
                Announcements
              </h2>
              <EventAnnouncements
                eventId={id as string}
                isFounder={isFounder}
              />
            </div>
          )}

          {activeTab === 'attendees' && (
            <div className="app-card p-6 space-y-4">
              <div className="flex flex-col gap-2 mb-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-xl font-bold text-yellow-400 flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Attendees
                    {csvAppendedCount > 0 && (
                      <span className="text-xs font-normal bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded-md">
                        {csvAppendedCount} new
                      </span>
                    )}
                  </h2>
                  {canViewAttendees && (
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => {
                          setCsvAppendedCount(0);
                          runCsvSync();
                        }}
                        disabled={csvSyncInProgress}
                        className="px-4 py-2 bg-gray-700 text-white font-medium rounded-lg hover:bg-gray-600 transition-all flex items-center gap-2 disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-4 h-4 ${csvSyncInProgress ? 'animate-spin' : ''}`}
                        />
                        Sync
                      </Button>
                      <Button
                        onClick={async () => {
                          try {
                            await downloadParticipantsCSV(id, token);
                          } catch (error) {
                            console.error('Error downloading CSV:', error);
                          }
                        }}
                        disabled={csvSyncInProgress}
                        className="px-4 py-2 bg-yellow-400 text-black font-bold rounded-lg hover:bg-yellow-500 transition-all flex items-center gap-2 disabled:opacity-50"
                      >
                        <Download className="w-4 h-4" />
                        Download CSV
                      </Button>
                    </div>
                  )}
                </div>
                {canViewAttendees && (
                  <p className="text-zinc-500 text-sm">
                    Last updated at{' '}
                    {lastCsvUpdatedAt
                      ? lastCsvUpdatedAt.toLocaleTimeString()
                      : '—'}
                  </p>
                )}
              </div>

              {!canViewAttendees ? (
                isResolvingAttendeeAccess ? (
                  <div className="text-center py-8">
                    <p className="text-zinc-400">Loading attendees...</p>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-zinc-400">
                      You are not allowed to view the attendees list.
                    </p>
                  </div>
                )
              ) : isParticipantsLoading && !participantsData ? (
                <div className="text-center py-8">
                  <p className="text-zinc-400">Loading attendees...</p>
                </div>
              ) : participantsError && !participantsData ? (
                <div className="text-center py-8">
                  <p className="text-red-400">
                    Failed to load attendees. Please try again.
                  </p>
                </div>
              ) : participantsTotalAll === 0 && !debouncedAttendeeSearch ? (
                <div className="text-center py-8">
                  <p className="text-zinc-400">No attendees registered yet.</p>
                </div>
              ) : (
                <AttendeesTable
                  participants={participants}
                  isPaid={participantsData?.isPaid ?? !!data.isPaidEvent}
                  questions={participantsData?.questions}
                  search={attendeeSearch}
                  onSearchChange={setAttendeeSearch}
                  page={participantsPage}
                  limit={participantsLimit}
                  totalPages={participantsPagination?.totalPages ?? 1}
                  total={participantsPagination?.total ?? participants.length}
                  totalAll={participantsTotalAll}
                  onPageChange={(p) =>
                    setParticipantsPage(
                      Math.min(
                        Math.max(1, p),
                        participantsPagination?.totalPages ?? 1
                      )
                    )
                  }
                  isFetching={isParticipantsFetching}
                />
              )}
            </div>
          )}

          {/* CTA */}
          <div className="pt-6 border-t border-app-border/80">
            <h3 className="text-xl font-bold text-yellow-400 mb-2">
              Make Your Campus Life Unforgettable
            </h3>
            <p className="text-zinc-300 mb-4 text-sm">
              Join Zynvo and connect with your campus community.
            </p>
            <Button
              onClick={() => router.push(signupEventHref)}
              className="bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg px-5 py-2"
            >
              Join Zynvo
            </Button>
          </div>
        </div>

        {/* Right Column - Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Contact Card */}
          {(data.contactEmail || data.contactPhone) && (
            <div className="app-card p-5">
              <h3 className="text-lg font-semibold mb-4 text-white">Contact</h3>
              <div className="space-y-3">
                {data.contactEmail && (
                  <a
                    href={`mailto:${data.contactEmail}`}
                    className="flex items-center gap-3 text-sm text-zinc-300 hover:text-yellow-400 transition-colors"
                  >
                    <Mail className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                    <span className="break-all">{data.contactEmail}</span>
                  </a>
                )}
                {data.contactPhone && (
                  <a
                    href={`tel:${data.contactPhone}`}
                    className="flex items-center gap-3 text-sm text-zinc-300 hover:text-yellow-400 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                    <span>{data.contactPhone}</span>
                  </a>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-app-border">
                <a
                  href={googleCalendarHref}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 bg-app-surface border border-app-border hover:border-yellow-400/50 text-white transition-colors text-sm"
                >
                  <Share2 className="w-4 h-4" />
                  Save / Share
                </a>
              </div>
            </div>
          )}

          {/* Compact Poster Card */}
          {data.posterUrl && (
            <div className="app-card p-3">
              <div className={`rounded-lg overflow-hidden bg-gray-950 w-full flex items-center justify-center ${posterOrientation === 'portrait' ? 'py-2' : ''}`}>
                <img
                  src={asWebp(data.posterUrl)}
                  alt={`${data.EventName || 'Event'} poster`}
                  loading="lazy"
                  decoding="async"
                  className={
                    posterOrientation === 'landscape'
                      ? 'w-full max-h-[320px] object-contain block'
                      : 'max-h-[400px] w-auto max-w-full object-contain block rounded-md'
                  }
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <CollegeRegistrationBlockedModal
        isOpen={collegeBlockModal.open}
        onOpenChange={(open) =>
          setCollegeBlockModal((prev) => ({ ...prev, open }))
        }
        reason={collegeBlockModal.reason}
        organizerCollegeName={data.university}
        userCollegeName={currentUser?.collegeName}
        onGoToProfile={() => router.push('/dashboard')}
      />

      <NoTokenModal
        isOpen={isAuthModalOpen}
        onOpenChange={setIsAuthModalOpen}
        hasToken={hasTokenForModal}
        variant="event_register"
      />

      {/* Add Speaker Modal */}
      <AddSpeakerModal
        isOpen={isAddSpeakerModalOpen}
        onClose={() => setIsAddSpeakerModalOpen(false)}
        eventId={id}
      />

      {/* Add Judge Modal */}
      <AddJudgeModal
        isOpen={isAddJudgeModalOpen}
        onClose={() => setIsAddJudgeModalOpen(false)}
        eventId={id}
      />

      {/* Edit Judge Modal */}
      <AddJudgeModal
        isOpen={!!editingJudge}
        onClose={() => setEditingJudge(null)}
        eventId={id}
        initialData={editingJudge ?? undefined}
        onSave={(data) => {
          if (!editingJudge) return;
          updateJudgeMutation.mutate(
            { eventId: id as string, judgeId: editingJudge.id, ...data },
            { onSuccess: () => setEditingJudge(null) }
          );
        }}
      />

      {/* Payment Proof Modal for Paid Events */}
      <PaymentProofModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onProofSubmitted={handlePaymentProofSubmitted}
        qrCodeUrl={data.paymentQRCode || ''}
        eventName={data.EventName}
        paymentAmount={data.paymentAmount || 0}
        isSubmitting={isRegistering}
      />

      {/* Custom Questions Modal */}
      {showCustomQuestionsModal && data.customQuestions?.length ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-lg rounded-xl border border-app-border bg-[#0B0B0B] p-6 shadow-xl">
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-white">
                Registration Questions
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                The organizer needs a few extra details before you register.
              </p>
            </div>

            <div className="max-h-[55vh] space-y-4 overflow-y-auto pr-1 scrollbar-overlay">
              {data.customQuestions.map((question, index) => {
                const questionId = question.id || String(index);
                const value = customQuestionsForm[questionId] || '';

                return (
                  <div key={questionId}>
                    <label
                      htmlFor={`custom-answer-${questionId}`}
                      className="mb-1 block text-sm font-medium text-yellow-400"
                    >
                      {question.label}
                      {question.required ? ' *' : ''}
                    </label>

                    {question.type === 'select' ? (
                      <select
                        id={`custom-answer-${questionId}`}
                        value={value}
                        onChange={(e) =>
                          setCustomQuestionsForm((prev) => ({
                            ...prev,
                            [questionId]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-app-border-strong bg-app-surface px-4 py-2 text-white outline-none focus:border-yellow-500"
                      >
                        <option value="">Select an option</option>
                        {(question.options || []).map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`custom-answer-${questionId}`}
                        type={question.type === 'url' ? 'url' : 'text'}
                        value={value}
                        onChange={(e) =>
                          setCustomQuestionsForm((prev) => ({
                            ...prev,
                            [questionId]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-app-border-strong bg-app-surface px-4 py-2 text-white outline-none focus:border-yellow-500"
                        placeholder={
                          question.type === 'url'
                            ? 'https://...'
                            : 'Your answer'
                        }
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCustomQuestionsModal(false)}
                className="rounded-lg bg-app-raised px-4 py-2 font-semibold text-zinc-300 transition-colors hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCustomQuestionsSubmit}
                disabled={isRegistering}
                className="rounded-lg bg-yellow-500 px-4 py-2 font-semibold text-black transition-colors hover:bg-yellow-400 disabled:opacity-70"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Achievement Celebration Modal */}
      <AchievementCelebration
        isOpen={showCelebration && registrationStatus !== 'waitlisted'}
        onClose={() => setShowCelebration(false)}
        onInvite={referral?.canShare ? () => {
          setShowCelebration(false);
          if (activeTab === 'referrals') requestAnimationFrame(() => referralTabRef.current?.focus());
          else {
            focusReferralTab.current = true;
            setActiveTab('referrals');
          }
        } : undefined}
        eventName={data.EventName || 'Event'}
        status={registrationStatus}
      />

      {/* WhatsApp Group Modal */}
      {showWhatsappModal && registrationStatus === 'confirmed' && data.whatsappLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-[#0B0B0B] border border-app-border rounded-xl p-8 max-w-md w-full mx-4">
            <div className="text-center">
              <div className="text-6xl mb-4">💚</div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Join WhatsApp Group!
              </h2>
              <p className="text-zinc-300 mb-6">
                You&apos;ve registered on Zynvo
                {data.eventWebsite
                  ? ' — make sure you also completed what’s required on the Event Website'
                  : ''}
                . Join the WhatsApp group next to get announcements and connect
                with other participants.
              </p>
              <div className="space-y-3">
                <a
                  href={data.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors"
                >
                  <span>Open WhatsApp Group</span>
                  <ChevronRight className="w-5 h-5" />
                </a>
                <button
                  onClick={() => setShowWhatsappModal(false)}
                  className="w-full px-6 py-3 bg-app-raised hover:bg-gray-700 text-zinc-300 rounded-lg font-semibold transition-colors"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Eventid;
