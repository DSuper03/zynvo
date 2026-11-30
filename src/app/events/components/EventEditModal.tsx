'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  X,
  Calendar,
  Globe,
  Upload,
  Mail,
  Phone,
  ChevronLeft,
  ChevronRight,
  Check,
  Users,
  CreditCard,
  Lock,
} from 'lucide-react';
import Image from 'next/image';
import { MagicCard } from '@/components/magicui/magic-card';
import { Card } from '@/components/ui/card';
import { InteractiveHoverButton } from '@/components/magicui/interactive-hover-button';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import RichTextEditor from '@/components/RichTextEditor';
import TagInput from '@/components/TagInput';
import { readTags } from '@/lib/eventTags';
import { descriptionToPlainText } from '@/lib/richDescription';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EventFormData } from '@/types/global-Interface';
import CustomQuestionsEditor from '@/components/CustomQuestionsEditor';
import {
  normalizeQuestions,
  questionsChanged,
  validateQuestions,
} from '@/lib/customQuestions';
import { toBase64, uploadImageToImageKit, compressImageToUnder2MB } from '@/lib/imgkit';
import { toast } from 'sonner';
import axios from 'axios';
import NoTokenModal from '@/components/modals/remindModal';
import { collegesWithClubs } from '@/components/colleges/college';
import { useRouter } from 'next/navigation';
import AchievementUnlockModal from '@/components/AchievementUnlockModal';
import { notifyDataChanged } from '@/lib/dataEvents';
interface EventEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  eventData?: any;
  eventId?: string;
  onUpdateSuccess?: () => void;
}

const EMPTY_EVENT_FORM: EventFormData = {
  eventMode: '',
  eventName: '',
  university: '',
  tagline: '',
  description: '',
  eventType: '',
  maxTeamSize: 1,
  venue: '',
  collegeStudentsOnly: false,
  noParticipationFee: true,
  coreTeamOnly: false,
  eventWebsite: '',
  eventStartDate: '',
  eventEndDate: '',
  applicationStartDate: '',
  applicationEndDate: '',
  prizes: '',
  contactEmail: '',
  contactPhone: '',
  form: '',
  whatsappLink: '',
  isPaidEvent: false,
  paymentQRCode: '',
  paymentAmount: 0,
  maxParticipants: '',
  customQuestions: [],
  tags: [],
};

const EVENT_TYPE_VALUES = [
  'hackathon',
  'workshop',
  'induction',
  'conference',
  'competition',
  'cultural',
  'sports',
  'technical',
  'others',
] as const;

function firstNonEmpty(...values: unknown[]): string {
  for (const value of values) {
    if (value === undefined || value === null) continue;
    const asString = String(value).trim();
    if (asString) return String(value);
  }
  return '';
}

function toDateInputValue(value: unknown): string {
  if (!value) return '';
  const raw = String(value);
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '';
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const day = String(parsed.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function normalizeEventMode(value: unknown): EventFormData['eventMode'] {
  const mode = String(value || '').trim().toLowerCase();
  if (mode === 'online' || mode === 'offline' || mode === 'hybrid') return mode;
  return '';
}

function normalizeEventType(value: unknown): EventFormData['eventType'] {
  const type = String(value || '').trim().toLowerCase();
  if (type === 'other') return 'others';
  if (EVENT_TYPE_VALUES.includes(type as (typeof EVENT_TYPE_VALUES)[number])) {
    return type as EventFormData['eventType'];
  }
  return type ? (type as EventFormData['eventType']) : '';
}

function mapEventToFormData(source: any): {
  form: EventFormData;
  posterUrl: string;
  qrUrl: string;
} | null {
  if (!source) return null;

  const posterUrl = firstNonEmpty(
    source.posterUrl,
    source.eventHeaderImage,
    source.eventHeader,
    source.image
  );
  const qrUrl = firstNonEmpty(source.qrCodeUrl, source.paymentQRCode);
  const isPaid =
    Boolean(source.isPaid ?? source.isPaidEvent) || Boolean(qrUrl);
  const paymentAmountRaw = firstNonEmpty(
    source.paymentAmount,
    source.Fees,
    source.fees
  );
  const maxTeamSize = Number(
    firstNonEmpty(source.maxTeamSize, source.TeamSize, 1)
  );
  const maxParticipantsRaw = source.maxParticipants;

  return {
    form: {
      eventMode: normalizeEventMode(firstNonEmpty(source.eventMode, source.EventMode)),
      eventName: firstNonEmpty(source.eventName, source.EventName),
      university: firstNonEmpty(source.university),
      tagline: firstNonEmpty(source.tagline),
      description: firstNonEmpty(source.description),
      eventType: normalizeEventType(firstNonEmpty(source.eventType, source.EventType)),
      maxTeamSize: Number.isFinite(maxTeamSize) && maxTeamSize > 0 ? maxTeamSize : 1,
      venue: firstNonEmpty(source.venue, source.Venue),
      collegeStudentsOnly: Boolean(source.collegeStudentsOnly),
      noParticipationFee: !isPaid,
      coreTeamOnly: Boolean(source.coreTeamOnly),
      eventWebsite: firstNonEmpty(
        source.eventWebsite,
        source.EventUrl,
        source.EventWebsite,
        source.link1
      ),
      eventStartDate: toDateInputValue(
        firstNonEmpty(source.eventStartDate, source.startDate)
      ),
      eventEndDate: toDateInputValue(
        firstNonEmpty(source.eventEndDate, source.endDate)
      ),
      applicationStartDate: toDateInputValue(source.applicationStartDate),
      applicationEndDate: toDateInputValue(source.applicationEndDate),
      prizes: firstNonEmpty(source.prizes),
      contactEmail: firstNonEmpty(source.contactEmail),
      contactPhone: firstNonEmpty(source.contactPhone),
      form: firstNonEmpty(
        source.form,
        source.Form,
        source.registrationForm,
        source.link2
      ),
      whatsappLink: firstNonEmpty(
        source.whatsappLink,
        source.whatsappGroupLink,
        source.link3
      ),
      isPaidEvent: isPaid,
      paymentQRCode: qrUrl,
      paymentAmount: paymentAmountRaw ? parseInt(String(paymentAmountRaw), 10) || 0 : 0,
      maxParticipants:
        maxParticipantsRaw === undefined ||
        maxParticipantsRaw === null ||
        maxParticipantsRaw === ''
          ? ''
          : maxParticipantsRaw,
      customQuestions: Array.isArray(source.customQuestions)
        ? source.customQuestions
        : [],
      tags: readTags(source.tags),
    },
    posterUrl,
    qrUrl,
  };
}

function mergeEventForm(
  current: EventFormData,
  original: EventFormData | null
): EventFormData {
  if (!original) return current;

  const keepText = (next: string | undefined, prev: string | undefined) => {
    const nextValue = next ?? '';
    if (nextValue.trim()) return nextValue;
    return prev || nextValue;
  };

  return {
    ...original,
    ...current,
    eventMode: current.eventMode || original.eventMode,
    eventName: keepText(current.eventName, original.eventName),
    university: keepText(current.university, original.university),
    tagline: current.tagline,
    description: keepText(current.description, original.description),
    eventType: current.eventType || original.eventType,
    maxTeamSize: current.maxTeamSize || original.maxTeamSize,
    venue: keepText(current.venue, original.venue),
    eventWebsite: current.eventWebsite,
    eventStartDate: keepText(current.eventStartDate, original.eventStartDate),
    eventEndDate: keepText(current.eventEndDate, original.eventEndDate),
    applicationStartDate: current.applicationStartDate,
    applicationEndDate: current.applicationEndDate,
    prizes: current.prizes,
    contactEmail: keepText(current.contactEmail, original.contactEmail),
    contactPhone: keepText(current.contactPhone, original.contactPhone),
    form: current.form,
    whatsappLink: current.whatsappLink,
    paymentQRCode: current.paymentQRCode || original.paymentQRCode,
    // The form already starts from the saved questions, so an empty list here
    // means the organiser removed them all.
    customQuestions: current.customQuestions ?? original.customQuestions,
    // The form starts from the saved tags, so an empty list means "removed all".
    tags: current.tags ?? original.tags,
  };
}

const EventEditModal: React.FC<EventEditModalProps> = ({
  isOpen,
  onClose,
  eventData,
  eventId,
  onUpdateSuccess,
}) => {
  const [token, setToken] = useState('');
  const [img, setImg] = useState<File | null>(null);
  const [qrCodeImg, setQrCodeImg] = useState<File | null>(null);
  const [qrCodePreviewUrl, setQrCodePreviewUrl] = useState('');
  const [step, setStep] = useState(1);
  // Organiser accepted that changing questions clears existing answers
  const [ackQuestionReset, setAckQuestionReset] = useState(false);
  const [formData, setFormData] = useState<EventFormData>(EMPTY_EVENT_FORM);
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [lockedUniversity, setLockedUniversity] = useState<string>('');
  const [clubName, setClubName] = useState<string>('');
  const [eventCount, setEventCount] = useState(0);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [unlockedBadge, setUnlockedBadge] = useState<{ name: string; count: number; description: string } | null>(null);
  const [closeAfterAchievement, setCloseAfterAchievement] = useState(false);
  const [originalAppEndDate, setOriginalAppEndDate] = useState<string | null>(null);
  const [originalFormData, setOriginalFormData] = useState<EventFormData | null>(null);
  const [originalPosterUrl, setOriginalPosterUrl] = useState('');
  const [originalQrUrl, setOriginalQrUrl] = useState('');
  const [showAnnouncementPrompt, setShowAnnouncementPrompt] = useState(false);
  const [announcementMsg, setAnnouncementMsg] = useState("");

  // Helper function to get today's date in YYYY-MM-DD format
  const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getMinDateForField = (originalValue?: string) => {
    const today = getTodayDateString();
    if (originalValue && originalValue < today) return originalValue;
    return today;
  };
  useEffect(() => {
    const tok = localStorage.getItem('token');
    if (tok) setToken(tok);
    else {
       toast('Login required', { id: 'login-required',
          action: {
            
            label: 'Sign in',
            onClick: () => router.push('/auth/signin'),
          },
        });
      setIsModalOpen(true);
      return;
    }
    const session = sessionStorage.getItem('activeSession');
    if (!session) {
      setIsModalOpen(true);
      return;
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    setStep(1);
    setAckQuestionReset(false);
    setImg(null);
    setQrCodeImg(null);
    setErrors({});
    setIsSubmitting(false);

    const applySource = (source: any) => {
      const mapped = mapEventToFormData(source);
      if (!mapped) return;
      const nextForm = {
        ...mapped.form,
        university: lockedUniversity || mapped.form.university,
      };
      setFormData(nextForm);
      setOriginalFormData(nextForm);
      setOriginalAppEndDate(nextForm.applicationEndDate || '');
      setPreviewUrl(mapped.posterUrl);
      setQrCodePreviewUrl(mapped.qrUrl);
      setOriginalPosterUrl(mapped.posterUrl);
      setOriginalQrUrl(mapped.qrUrl);
    };

    applySource(eventData);

    const loadLatest = async () => {
      if (!eventId) return;
      const tok = token || (typeof window !== 'undefined' ? localStorage.getItem('token') : '') || '';
      if (!tok) return;
      try {
        const res = await axios.get(`/api/v1/events/event/${eventId}`, {
          headers: { authorization: `Bearer ${tok}` },
        });
        const latest = (res.data as any)?.response;
        if (latest) applySource(latest);
      } catch {
        // Keep the snapshot hydrated from eventData.
      }
    };

    loadLatest();
    // lockedUniversity is applied when present; the user fetch effect also keeps it in formData.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, eventId, eventData, token]);

  // Auto-fill and lock university to the founder's collegeName
  useEffect(() => {
    const fetchUser = async () => {
      try {
        if (!token) return;
        const res = await axios.get<{ user: { collegeName: string , clubName: string} }>(
          `/api/v1/user/getUser`,
          {
            headers: { authorization: `Bearer ${token}` },
          }
        );
        const collegeName = res.data?.user?.collegeName || '';
        if (collegeName) {
          setLockedUniversity(collegeName);
          setFormData((prev: any) => ({ ...prev, university: collegeName }));
        }
        const clubName = res?.data?.user?.clubName || '';
        if (clubName) {
        setClubName(clubName);
         
        }
        
        // Fetch event count for this founder
        try {
          const eventRes = await axios.get<{ count: number }>(
            `/api/v1/events/founder-event-count`,
            {
              headers: { authorization: `Bearer ${token}` },
            }
          );
          setEventCount(eventRes.data?.count || 0);
        } catch (e) {
          console.log('Could not fetch event count');
        }
      } catch (e) {
        // ignore; backend will still validate
      }
    };
    fetchUser();
  }, [token]);

  // Memoized handler for input changes
  const handleChange = useCallback((
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev: any) => {
      const updated = { ...prev, [name]: value };
      
      // Validate dates in real-time
      const newErrors: Record<string, string> = { ...errors };
      
      // Validate event end date vs start date
      if (name === 'eventStartDate' || name === 'eventEndDate') {
        if (updated.eventStartDate && updated.eventEndDate) {
          const startDate = new Date(updated.eventStartDate);
          const endDate = new Date(updated.eventEndDate);
          if (endDate < startDate) {
            newErrors.eventEndDate = 'End date cannot be before start date';
          } else {
            delete newErrors.eventEndDate;
          }
        }
      }
      
      // Validate application end date vs start date
      if (name === 'applicationStartDate' || name === 'applicationEndDate') {
        if (updated.applicationStartDate && updated.applicationEndDate) {
          const appStartDate = new Date(updated.applicationStartDate);
          const appEndDate = new Date(updated.applicationEndDate);
          if (appEndDate < appStartDate) {
            newErrors.applicationEndDate = 'Application end date cannot be before start date';
          } else {
            delete newErrors.applicationEndDate;
          }
        }
      }
      
      // Clear error when field is edited (only if validation passes)
      if (newErrors[name]) {
        delete newErrors[name];
      }
      
      setErrors(newErrors);
      return updated;
    });
  }, [errors]);

  // Memoized handler for checkbox changes
  const handleCheckboxChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: checked }));
  }, []);

  // Handle file upload with compression under 2MB
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const maxBytes = 2 * 1024 * 1024;
      let processed = file;
      if (file.size > maxBytes) {
        processed = await compressImageToUnder2MB(file);
        if (processed.size > maxBytes) {
          toast('Could not compress image under 2 MB. Try a smaller image.');
          return;
        }
      }
      setImg(processed);
      const fileReader = new FileReader();
      fileReader.onload = () => {
        if (typeof fileReader.result === 'string') {
          setPreviewUrl(fileReader.result);
        }
      };
      fileReader.readAsDataURL(processed);
      e.currentTarget.value = '';
    }
  };

  // Handle QR code file upload
  const handleQRCodeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const maxBytes = 2 * 1024 * 1024;
      let processed = file;
      if (file.size > maxBytes) {
        processed = await compressImageToUnder2MB(file);
        if (processed.size > maxBytes) {
          toast('Could not compress QR code image under 2 MB. Try a smaller image.');
          return;
        }
      }
      setQrCodeImg(processed);
      const fileReader = new FileReader();
      fileReader.onload = () => {
        if (typeof fileReader.result === 'string') {
          setQrCodePreviewUrl(fileReader.result);
        }
      };
      fileReader.readAsDataURL(processed);
      e.currentTarget.value = '';
    }
  };

  // People who already registered (their answers are tied to the questions)
  const registrationCount =
    Number(eventData?._count?.attendees ?? eventData?.attendeesCount ?? 0) || 0;

  const questionsChangedNow =
    Boolean(originalFormData) &&
    questionsChanged(formData.customQuestions, originalFormData?.customQuestions);

  /** First problem with the registration questions, or null. */
  const questionsProblem = (): string | null => {
    const invalid = validateQuestions(formData.customQuestions);
    if (invalid) return invalid;
    if (registrationCount > 0 && questionsChangedNow && !ackQuestionReset) {
      return 'Please confirm that the answers already collected will be cleared.';
    }
    return null;
  };

  // Validate form based on current step
  const validateStep = () => {
    const newErrors: Record<string, string> = {};
    if (!formData) return false; // Add this check

    switch (step) {
      case 1:
        if (!formData.eventMode) newErrors.eventMode = 'Event mode is required';
        if (!formData.eventName?.trim())
          newErrors.eventName = 'Event name is required';
        if (!formData.university)
          newErrors.university = 'University is required';
        if (!formData.description?.trim())
          newErrors.description = 'Description is required';
        if (!formData.eventType) newErrors.eventType = 'Event type is required';
        break;

      case 2:
        // Don't repeat step 1 validations here - only validate step 2 fields
        if (!formData.maxTeamSize)
          newErrors.maxTeamSize = 'Maximum team size is required';
        if (!formData.venue?.trim()) newErrors.venue = 'Venue is required';
        {
          const problem = questionsProblem();
          if (problem) newErrors.customQuestions = problem;
        }
        // Validate paid event fields
        if (formData.isPaidEvent) {
          if (!qrCodeImg && !qrCodePreviewUrl) {
            newErrors.paymentQRCode = 'QR code is required for paid events';
          }
          if (!formData.paymentAmount || formData.paymentAmount <= 0) 
            newErrors.paymentAmount = 'Payment amount is required and must be greater than 0';
        }
        break;

      case 3:
        if (!formData.eventStartDate)
          newErrors.eventStartDate = 'Event start date is required';
        if (!formData.eventEndDate)
          newErrors.eventEndDate = 'Event end date is required';
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const isUnchangedDate = (field: 'eventStartDate' | 'eventEndDate' | 'applicationStartDate' | 'applicationEndDate') =>
          Boolean(originalFormData && formData[field] === originalFormData[field]);
        
        // Validate start date is not in the past unless it was already saved
        if (formData.eventStartDate && !isUnchangedDate('eventStartDate')) {
          const startDate = new Date(formData.eventStartDate);
          if (startDate < today) {
            newErrors.eventStartDate = 'Event start date cannot be in the past';
          }
        }
        
        // Validate application start date is not in the past unless it was already saved
        if (formData.applicationStartDate && !isUnchangedDate('applicationStartDate')) {
          const appStartDate = new Date(formData.applicationStartDate);
          if (appStartDate < today) {
            newErrors.applicationStartDate = 'Application start date cannot be in the past';
          }
        }
        
        // Validate end date is not before start date
        if (formData.eventStartDate && formData.eventEndDate) {
          const startDate = new Date(formData.eventStartDate);
          const endDate = new Date(formData.eventEndDate);
          if (endDate < startDate) {
            newErrors.eventEndDate = 'End date cannot be before start date';
          }
        }
        
        // Validate application end date is not before application start date
        if (formData.applicationStartDate && formData.applicationEndDate) {
          const appStartDate = new Date(formData.applicationStartDate);
          const appEndDate = new Date(formData.applicationEndDate);
          if (appEndDate < appStartDate) {
            newErrors.applicationEndDate = 'Application end date cannot be before start date';
          }
        }
        
        if (!formData.contactEmail?.trim())
          newErrors.contactEmail = 'Contact email is required';
        if (!formData.contactPhone?.trim())
          newErrors.contactPhone = 'Contact phone is required';
        break;

      case 4:
        if (!img && !previewUrl) {
          newErrors.image = 'Event image is required';
        }
        break;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  // Navigate to next step
  const nextStep = () => {
    if (validateStep()) {
      setStep((prev) => Math.min(prev + 1, 4));
    } else {
      console.log('Validation failed for step:', step);
      console.log('Current errors:', errors);
    }
  };

  // Navigate to previous step
  const prevStep = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  // Submit the form
  const handleSubmit = async () => {
    if (!token) {
      toast('please login or signup');
      return;
    }
    if (!validateStep()) return;
    const questionIssue = questionsProblem();
    if (questionIssue) {
      setErrors((prev) => ({ ...prev, customQuestions: questionIssue }));
      setStep(2);
      toast.error(questionIssue);
      return;
    }

    setIsSubmitting(true);

    try {
    const mergedForm = mergeEventForm(formData, originalFormData);
    const datesUnchanged =
      Boolean(originalFormData) &&
      mergedForm.eventStartDate === originalFormData?.eventStartDate &&
      mergedForm.eventEndDate === originalFormData?.eventEndDate &&
      mergedForm.applicationStartDate === originalFormData?.applicationStartDate &&
      mergedForm.applicationEndDate === originalFormData?.applicationEndDate;

    // Server-side date conflict check (skip when dates were not edited)
    if (!datesUnchanged) {
    try {
      const dateCheckRes = await axios.post(
        `/api/v1/events/checkEventDates`,
        {
          eventStartDate: mergedForm.eventStartDate,
          eventEndDate: mergedForm.eventEndDate,
          applicationStartDate: mergedForm.applicationStartDate,
          applicationEndDate: mergedForm.applicationEndDate,
        },
        {
          headers: { authorization: `Bearer ${token}` },
        }
      );
      const { isValid, errors: dateErrors, warnings, existingEvents } = dateCheckRes.data;

      if (!isValid && dateErrors?.length) {
        dateErrors.forEach((msg: string) => toast.error(msg));
        setIsSubmitting(false);
        return;
      }

      if (warnings?.length) {
        warnings.forEach((msg: string) => toast(msg, { duration: 5000 }));
      }

      if (existingEvents?.length) {
        toast(`${existingEvents.length} event(s) already scheduled in this period. Double-check your dates.`, { duration: 6000 });
      }
    } catch {
      // Non-blocking: if the check endpoint fails, proceed with update
    }
    }
    let imageLink = originalPosterUrl;
    if (img) {
      const maxBytes = 2 * 1024 * 1024;
      let toUpload = img;
      if (img.size > maxBytes) {
        toUpload = await compressImageToUnder2MB(img);
        if (toUpload.size > maxBytes) {
          toast('Could not compress image under 2 MB. Try a smaller image.');
          setIsSubmitting(false);
          return;
        }
      }
      imageLink = await uploadImageToImageKit(await toBase64(toUpload), toUpload.name, '/events');
      toast('Image uploaded');
    } else if (!imageLink && !previewUrl) {
      toast('you are required to upload a poster');
      setIsSubmitting(false);
      return;
    }

    // Handle QR code upload for paid events — keep the saved QR unless a new file is chosen
    let qrCodeLink = originalQrUrl || mergedForm.paymentQRCode || '';
    if (mergedForm.isPaidEvent && qrCodeImg) {
      const maxBytes = 2 * 1024 * 1024;
      let toUpload = qrCodeImg;
      if (qrCodeImg.size > maxBytes) {
        toUpload = await compressImageToUnder2MB(qrCodeImg);
        if (toUpload.size > maxBytes) {
          toast('Could not compress QR code image under 2 MB. Try a smaller image.');
          setIsSubmitting(false);
          return;
        }
      }
      qrCodeLink = await uploadImageToImageKit(await toBase64(toUpload), toUpload.name, '/payment-qr');
      toast('Payment QR code uploaded');
    } else if (mergedForm.isPaidEvent && !qrCodeLink && !qrCodePreviewUrl) {
      toast('Payment QR code is required for paid events');
      setIsSubmitting(false);
      return;
    }

    // Build payload from the saved event, then overlay only the current form values
    const payload: any = {
      ...mergedForm,
      // Backend support for various field names
      EventUrl: mergedForm.eventWebsite,
      EventWebsite: mergedForm.eventWebsite,
      EventName: mergedForm.eventName,
      EventMode: mergedForm.eventMode,
      EventType: mergedForm.eventType,
      TeamSize: mergedForm.maxTeamSize,
      Venue: mergedForm.venue,
      registrationForm: mergedForm.form,
      Form: mergedForm.form,
      link1: mergedForm.eventWebsite,
      link2: mergedForm.form,
      link3: mergedForm.whatsappLink,
    };
    if (imageLink) payload.image = imageLink;

    // The server replaces the whole question list (and the answers tied to it)
    // whenever customQuestions is sent, so only send it when it really changed.
    if (originalFormData && questionsChanged(mergedForm.customQuestions, originalFormData.customQuestions)) {
      payload.customQuestions = normalizeQuestions(mergedForm.customQuestions);
    } else {
      delete payload.customQuestions;
    }

    if (payload.maxParticipants === '' || payload.maxParticipants === 0 || payload.maxParticipants === undefined || payload.maxParticipants === null) {
      payload.maxParticipants = null;
    } else {
      payload.maxParticipants = parseInt(payload.maxParticipants.toString(), 10);
    }

    // Map isPaidEvent to isPaid for backend
    if (mergedForm.isPaidEvent) {
      payload.isPaid = true;
      payload.paymentQRCode = qrCodeLink;
      payload.paymentAmount = mergedForm.paymentAmount;
    } else {
      payload.isPaid = false;
      // For free events, ensure these are not sent or are null
      delete payload.isPaidEvent;
      delete payload.paymentQRCode;
      delete payload.paymentAmount;
    }
    // Remove the frontend-only field
    delete payload.isPaidEvent;

    // Submit update request
    const updateResult = await axios.put<{ msg: string; id: string; }>(
      `/api/v1/events/event/${eventId}`,
      payload,
      { headers: { authorization: `Bearer ${token}` } }
    );

    if (updateResult.status === 200) {
      toast.success('Event updated');
      notifyDataChanged('event');
      setIsSubmitting(false);
      
      // Check if application date was extended
      if (originalAppEndDate && mergedForm.applicationEndDate) {
        const oldDate = new Date(originalAppEndDate);
        const newDate = new Date(mergedForm.applicationEndDate);
        if (newDate > oldDate) {
          setAnnouncementMsg(`The application deadline has been extended to ${mergedForm.applicationEndDate}!`);
          setShowAnnouncementPrompt(true);
          return;
        }
      }
      
      if (onUpdateSuccess) onUpdateSuccess();
      onClose();
    } else {
      toast(updateResult.data.msg);
      setIsSubmitting(false);
      onClose();
    }
    } catch {
      toast('Failed to update event. Please try again.');
      setIsSubmitting(false);
    }
  };
 
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-transparent">
      <Card className="flex min-h-full items-center justify-center p-4 bg-transparent  shadow-none">
        <MagicCard className="group relative bg-gray-900 rounded-xl w-full max-w-3xl transition-all duration-300 hover:scale-[1.01] border border-transparent hover:border-transparent">
          <div className="absolute inset-0 rounded-xl -z-10 bg-gray-900" />

          {/* Gradient border effect */}
          <div
            className="absolute -z-10 inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{
              background:
                'linear-gradient(90deg, #ff5bff 0%, #ff3131 50%, #38ff4c 100%)',
              padding: '1px',
              maskImage:
                'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              maskComposite: 'exclude',
            }}
          />

          {/* Modal Header */}
          <div className="sticky top-0 z-10 bg-gray-900 border-b border-yellow-500/30 p-4 flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-white">Edit Event</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Change only what you need. Unedited details stay as saved.
              </p>
            </div>
            <Button
              onClick={onClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X size={24} />
            </Button>
          </div>

          {/* Progress Indicator */}
          <div className="px-6 pt-5 pb-2">
            <div className="flex items-center">
              {(['Basics', 'Details', 'Timing', 'Media'] as const).map((label, i) => {
                const stepNum = i + 1;
                const done = step > stepNum;
                const active = step === stepNum;
                return (
                  <React.Fragment key={stepNum}>
                    <div className="flex flex-col items-center shrink-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${
                          done
                            ? 'bg-yellow-500 text-black'
                            : active
                            ? 'bg-yellow-500 text-black ring-4 ring-yellow-500/20'
                            : 'bg-gray-800 text-gray-500'
                        }`}
                      >
                        {done ? <Check className="w-4 h-4" /> : stepNum}
                      </div>
                      <span className={`text-xs mt-1.5 font-medium ${active ? 'text-yellow-400' : done ? 'text-gray-400' : 'text-gray-600'}`}>
                        {label}
                      </span>
                    </div>
                    {i < 3 && (
                      <div className={`flex-1 h-0.5 mx-2 mb-5 rounded-full transition-all ${step > stepNum ? 'bg-yellow-500' : 'bg-gray-800'}`} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Modal Body - Form Steps */}
          <form id="event-creation-form" onSubmit={(e) => { e.preventDefault(); if (step === 4) handleSubmit(); }} className="px-6 py-4 max-h-[60vh] overflow-y-auto scrollbar-overlay">
            {/* Step 1: Basic Info */}
            {step === 1 && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-yellow-400">
                  Event Basics
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-yellow-400 mb-2">
                      Event Mode*
                    </label>
                    <div className="grid grid-cols-3 gap-4">
                      {['Online', 'Offline', 'Hybrid'].map((mode) => (
                        <div
                          key={mode}
                          className={`
                            cursor-pointer border rounded-lg p-3 flex items-center justify-center
                            ${formData.eventMode === mode.toLowerCase()
                              ? 'bg-yellow-500/20 border-yellow-500 text-yellow-400'
                              : 'border-gray-700 text-gray-300 hover:border-gray-600'
                            }
                          `}
                          onClick={() => {
                            const modeValue = mode.toLowerCase();
                            setFormData((prev: any) => ({
                              ...prev,
                              eventMode: modeValue,
                              // If online, set venue to "Online"
                              venue: modeValue === 'online' ? 'Online' : prev.venue,
                            }));
                            if (errors.eventMode) {
                              setErrors((prev) => {
                                const newErrors = { ...prev };
                                delete newErrors.eventMode;
                                return newErrors;
                              });
                            }
                          }}
                        >
                          {mode}
                        </div>
                      ))}
                    </div>
                    {errors.eventMode && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.eventMode}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="eventName"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Event Name*
                    </label>
                    <input
                      id="eventName"
                      name="eventName"
                      type="text"
                      value={formData.eventName}
                      onChange={handleChange}
                      className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white px-4 py-2 rounded-lg focus:outline-none"
                      placeholder="Enter event name"
                    />
                    {errors.eventName && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.eventName}
                      </p>
                    )}
                  </div>

                { /* <div>
                    <label
                      htmlFor="university"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      University/College* (locked to your club)
                    </label>
                    <input
                      id="university"
                      name="university"
                      type="text"
                      value={`${lockedUniversity}${clubName ? `-${clubName}` : ''}` || formData.university}
                      readOnly
                      className="w-full bg-gray-800 border border-gray-700 text-white px-4 py-2 rounded-lg opacity-80 cursor-not-allowed"
                    />
                    {errors.university && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.university}
                      </p>
                    )}
                  </div>
                  */}

                  <div>
                    <label
                      htmlFor="tagline"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Tagline
                    </label>
                    <input
                      id="tagline"
                      name="tagline"
                      type="text"
                      value={formData.tagline}
                      onChange={handleChange}
                      className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white px-4 py-2 rounded-lg focus:outline-none"
                      placeholder="Enter a catchy tagline"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="description"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Description*
                    </label>
                    <RichTextEditor
                      id="description"
                      value={formData.description}
                      onChange={(value) =>
                        setFormData((prev: any) => ({ ...prev, description: value }))
                      }
                      invalid={!!errors.description}
                      rows={6}
                      placeholder="Describe your event"
                    />
                    {errors.description && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.description}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="eventType"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Event Type/Theme*
                    </label>
                    <Select
                      value={formData.eventType}
                      onValueChange={(value) => {
                        setFormData((prev: any) => ({
                          ...prev,
                          eventType: value,
                        }));
                        if (errors.eventType) {
                          setErrors((prev) => {
                            const newErrors = { ...prev };
                            delete newErrors.eventType;
                            return newErrors;
                          });
                        }
                      }}
                    >
                      <SelectTrigger className="bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white">
                        <SelectValue placeholder="Select event type" />
                      </SelectTrigger>
                      <SelectContent className="bg-black text-white">
                        <SelectItem value="hackathon">Hackathon</SelectItem>
                        <SelectItem value="workshop">Workshop</SelectItem>
                        <SelectItem value="induction">Induction</SelectItem>
                        <SelectItem value="conference">Conference</SelectItem>
                        <SelectItem value="competition">Competition</SelectItem>
                        <SelectItem value="cultural">Cultural</SelectItem>
                        <SelectItem value="sports">Sports</SelectItem>
                        <SelectItem value="technical">Technical</SelectItem>
                        <SelectItem value="others">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.eventType && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.eventType}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="event-tags"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Tags{' '}
                      <span className="font-normal text-gray-500">(optional)</span>
                    </label>
                    <TagInput
                      id="event-tags"
                      value={formData.tags || []}
                      onChange={(tags) =>
                        setFormData((prev: any) => ({ ...prev, tags }))
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Participation Details */}
            {step === 2 && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-yellow-400">
                  Participation Details
                </h3>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="maxTeamSize"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Maximum Team Size*
                    </label>
                    <input
                      id="maxTeamSize"
                      name="maxTeamSize"
                      type="number"
                      min="1"
                      value={formData.maxTeamSize}
                      onChange={handleChange}
                      className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white px-4 py-2 rounded-lg focus:outline-none"
                      placeholder="1"
                    />
                    {errors.maxTeamSize && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.maxTeamSize}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="maxParticipants"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Maximum Number of Participants (Optional)
                    </label>
                    <input
                      id="maxParticipants"
                      name="maxParticipants"
                      type="number"
                      min="1"
                      value={formData.maxParticipants}
                      onChange={handleChange}
                      className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white px-4 py-2 rounded-lg focus:outline-none"
                      placeholder="Uncapped limit"
                    />
                    <p className="mt-1 text-xs text-gray-400">
                      Leave empty for unlimited participation.
                    </p>
                  </div>

                  {formData.eventMode !== 'online' && (
                    <div>
                      <Label
                        htmlFor="venue"
                        className="block text-sm font-medium text-yellow-400 mb-1"
                      >
                        Venue*
                      </Label>
                      <Input
                        id="venue"
                        name="venue"
                        type="text"
                        value={formData.venue}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white px-4 py-2 rounded-lg focus:outline-none"
                        placeholder="Event venue"
                      />
                      {errors.venue && (
                        <p className="mt-1 text-sm text-red-500">
                          {errors.venue}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Access & Participation toggles */}
                  <div>
                    <p className="text-sm font-medium text-yellow-400 mb-3">Access Restrictions</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* College students only */}
                      <button
                        type="button"
                        onClick={() => setFormData((prev: any) => ({ ...prev, collegeStudentsOnly: !prev.collegeStudentsOnly }))}
                        className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                          formData.collegeStudentsOnly
                            ? 'border-yellow-500 bg-yellow-500/10'
                            : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border ${formData.collegeStudentsOnly ? 'bg-yellow-500 border-yellow-500' : 'border-gray-600'}`}>
                          {formData.collegeStudentsOnly && <Check className="w-3 h-3 text-black" />}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${formData.collegeStudentsOnly ? 'text-yellow-400' : 'text-gray-300'}`}>
                            College students only
                          </p>
                          <p className="text-xs text-gray-500">Restrict to your college</p>
                        </div>
                      </button>

                      {/* Core team only */}
                      <button
                        type="button"
                        onClick={() => setFormData((prev: any) => ({ ...prev, coreTeamOnly: !prev.coreTeamOnly }))}
                        className={`flex items-center gap-3 p-3 rounded-lg border text-left transition-all ${
                          formData.coreTeamOnly
                            ? 'border-yellow-500 bg-yellow-500/10'
                            : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
                        }`}
                      >
                        <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 border ${formData.coreTeamOnly ? 'bg-yellow-500 border-yellow-500' : 'border-gray-600'}`}>
                          {formData.coreTeamOnly && <Check className="w-3 h-3 text-black" />}
                        </div>
                        <div>
                          <p className={`text-sm font-medium ${formData.coreTeamOnly ? 'text-yellow-400' : 'text-gray-300'}`}>
                            Core team only
                          </p>
                          <p className="text-xs text-gray-500">Internal club members</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="eventWebsite"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      {formData.eventMode === 'online' ? 'Platform Link (e.g. Google Meet, Zoom)' : 'Event Website (optional)'}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="eventWebsite"
                        name="eventWebsite"
                        type="url"
                        value={formData.eventWebsite}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        placeholder="https://example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="form"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Registration/Application Form (optional)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="form"
                        name="form"
                        type="url"
                        value={formData.form || ''}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        placeholder="https://forms.google.com/... or https://typeform.com/..."
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      Add a link to your registration form (Google Forms, Typeform, etc.)
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="whatsappLink"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      WhatsApp Group Link (optional)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="whatsappLink"
                        name="whatsappLink"
                        type="url"
                        value={formData.whatsappLink || ''}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        placeholder="https://chat.whatsapp.com/..."
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      Share WhatsApp group link with registered participants
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="eventWebsite"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      {formData.eventMode === 'online' ? 'Platform Link (e.g. Google Meet, Zoom)' : 'Event Website (optional)'}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="eventWebsite"
                        name="eventWebsite"
                        type="url"
                        value={formData.eventWebsite}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        placeholder="https://example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="form"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Registration/Application Form (optional)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="form"
                        name="form"
                        type="url"
                        value={formData.form || ''}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        placeholder="https://forms.google.com/... or https://typeform.com/..."
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      Add a link to your registration form (Google Forms, Typeform, etc.)
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="whatsappLink"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      WhatsApp Group Link (optional)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        id="whatsappLink"
                        name="whatsappLink"
                        type="url"
                        value={formData.whatsappLink || ''}
                        onChange={handleChange}
                        className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        placeholder="https://chat.whatsapp.com/..."
                      />
                    </div>
                    <p className="mt-1 text-xs text-gray-400">
                      Share WhatsApp group link with registered participants
                    </p>
                  </div>

                  {/* Fee — single Free / Paid selector */}
                  <div className="border-t border-gray-800 pt-4">
                    <p className="text-sm font-medium text-yellow-400 mb-3">Participation Fee</p>
                    <div className="flex rounded-lg bg-gray-800 p-1 gap-1 mb-4">
                      <button
                        type="button"
                        onClick={() => setFormData((prev: any) => ({
                          ...prev,
                          isPaidEvent: false,
                          noParticipationFee: true,
                          paymentAmount: 0,
                        }))}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${
                          !formData.isPaidEvent
                            ? 'bg-yellow-500 text-black'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        Free
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData((prev: any) => ({
                          ...prev,
                          isPaidEvent: true,
                          noParticipationFee: false,
                        }))}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-medium transition-all ${
                          formData.isPaidEvent
                            ? 'bg-yellow-500 text-black'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        <CreditCard className="w-4 h-4" />
                        Paid
                      </button>
                    </div>

                    {formData.isPaidEvent && (
                      <div className="space-y-4 bg-gray-800/50 p-4 rounded-lg border border-yellow-500/20">
                        <div>
                          <label
                            htmlFor="paymentAmount"
                            className="block text-sm font-medium text-yellow-400 mb-1"
                          >
                            Registration Fee (₹)*
                          </label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 text-sm">₹</span>
                            <input
                              id="paymentAmount"
                              name="paymentAmount"
                              type="number"
                              min="1"
                              step="1"
                              value={formData.paymentAmount || ''}
                              onChange={handleChange}
                              className="w-full bg-gray-900 border border-gray-700 focus:border-yellow-500 text-white pl-7 pr-4 py-2.5 rounded-lg focus:outline-none"
                              placeholder="e.g. 500"
                            />
                          </div>
                          {errors.paymentAmount && (
                            <p className="mt-1 text-sm text-red-500">{errors.paymentAmount}</p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-yellow-400 mb-2">
                            Payment QR Code*
                          </label>
                          <p className="text-xs text-gray-400 mb-2">
                            Current QR is kept unless you upload a new one.
                          </p>
                          <input
                            type="file"
                            accept="image/*"
                            id="qrCodeUpload"
                            className="hidden"
                            onChange={handleQRCodeChange}
                          />
                          {qrCodePreviewUrl ? (
                            <div className="flex items-center gap-4">
                              <div className="relative w-28 h-28 shrink-0">
                                <Image
                                  src={qrCodePreviewUrl}
                                  alt="QR Code Preview"
                                  fill
                                  className="rounded-lg object-cover border border-gray-700"
                                />
                              </div>
                              <div className="flex flex-col gap-2">
                                <p className="text-sm text-gray-300">
                                  {qrCodeImg ? 'New QR code selected' : 'Current payment QR'}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => { setQrCodeImg(null); setQrCodePreviewUrl(''); }}
                                  className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1"
                                >
                                  <X className="w-3 h-3" /> Remove
                                </button>
                                <label htmlFor="qrCodeUpload" className="text-xs text-yellow-400 hover:text-yellow-300 cursor-pointer">
                                  Replace
                                </label>
                              </div>
                            </div>
                          ) : (
                            <label htmlFor="qrCodeUpload" className="cursor-pointer block">
                              <div className="w-full bg-gray-900 border-2 border-dashed border-gray-700 rounded-lg p-5 hover:border-yellow-500 transition-colors flex flex-col items-center justify-center gap-1.5">
                                <Upload className="w-7 h-7 text-gray-400" />
                                <span className="text-sm text-gray-400">Click to upload QR code</span>
                                <span className="text-xs text-gray-600">Max 2 MB · PNG, JPG</span>
                              </div>
                            </label>
                          )}
                          {errors.paymentQRCode && (
                            <p className="mt-1 text-sm text-red-500">{errors.paymentQRCode}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <CustomQuestionsEditor
                  questions={formData.customQuestions || []}
                  onChange={(customQuestions) => {
                    setFormData((prev: any) => ({ ...prev, customQuestions }));
                    setAckQuestionReset(false);
                    setErrors((prev) => {
                      if (!prev.customQuestions) return prev;
                      const { customQuestions: _drop, ...rest } = prev;
                      return rest;
                    });
                  }}
                  registrationCount={registrationCount}
                  changed={questionsChangedNow}
                  acknowledged={ackQuestionReset}
                  onAcknowledgeChange={setAckQuestionReset}
                  error={errors.customQuestions}
                />
              </div>
            )}

            {/* Step 3: Timing & Contact */}
            {step === 3 && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-yellow-400">
                  Event Timeline & Contact
                </h3>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="eventStartDate"
                        className="block text-sm font-medium text-yellow-400 mb-1"
                      >
                        Event Start Date*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Calendar className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          id="eventStartDate"
                          name="eventStartDate"
                          type="date"
                          value={formData.eventStartDate}
                          onChange={handleChange}
                          min={getMinDateForField(originalFormData?.eventStartDate)}
                          className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        />
                      </div>
                      {errors.eventStartDate && (
                        <p className="mt-1 text-sm text-red-500">
                          {errors.eventStartDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="eventEndDate"
                        className="block text-sm font-medium text-yellow-400 mb-1"
                      >
                        Event End Date*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Calendar className="size-5 text-gray-400" />
                        </div>
                        <input
                          id="eventEndDate"
                          name="eventEndDate"
                          type="date"
                          value={formData.eventEndDate}
                          onChange={handleChange}
                          min={formData.eventStartDate || undefined}
                          className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        />
                      </div>
                      {errors.eventEndDate && (
                        <p className="mt-1 text-sm text-red-500">
                          {errors.eventEndDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="applicationStartDate"
                        className="block text-sm font-medium text-yellow-400 mb-1"
                      >
                        Application Start Date
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Calendar className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          id="applicationStartDate"
                          name="applicationStartDate"
                          type="date"
                          value={formData.applicationStartDate}
                          onChange={handleChange}
                          min={getMinDateForField(originalFormData?.applicationStartDate)}
                          className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        />
                      </div>
                      {errors.applicationStartDate && (
                        <p className="mt-1 text-sm text-red-500">
                          {errors.applicationStartDate}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="applicationEndDate"
                        className="block text-sm font-medium text-yellow-400 mb-1"
                      >
                        Application End Date
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Calendar className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          id="applicationEndDate"
                          name="applicationEndDate"
                          type="date"
                          value={formData.applicationEndDate}
                          onChange={handleChange}
                          min={formData.applicationStartDate || undefined}
                          className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                        />
                      </div>
                      {errors.applicationEndDate && (
                        <p className="mt-1 text-sm text-red-500">
                          {errors.applicationEndDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="prizes"
                      className="block text-sm font-medium text-yellow-400 mb-1"
                    >
                      Event Prizes (if any)
                    </label>
                    <Textarea
                      id="prizes"
                      name="prizes"
                      rows={3}
                      value={formData.prizes}
                      onChange={handleChange}
                      className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white px-4 py-2 rounded-lg focus:outline-none"
                      placeholder="Describe prizes and rewards"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contactEmail"
                        className="block text-sm font-medium text-yellow-400 mb-1"
                      >
                        Contact Email*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          id="contactEmail"
                          name="contactEmail"
                          type="email"
                          value={formData.contactEmail}
                          onChange={handleChange}
                          className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                          placeholder="contact@example.com"
                        />
                      </div>
                      {errors.contactEmail && (
                        <p className="mt-1 text-sm text-red-500">
                          {errors.contactEmail}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contactPhone"
                        className="block text-sm font-medium text-yellow-400 mb-1"
                      >
                        Contact Phone*
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Phone className="size-5 text-gray-400" />
                        </div>
                        <input
                          id="contactPhone"
                          name="contactPhone"
                          type="tel"
                          value={formData.contactPhone}
                          onChange={handleChange}
                          className="w-full bg-gray-800 border border-gray-700 focus:border-yellow-500 text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none"
                          placeholder="+91 1234567890"
                        />
                      </div>
                      {errors.contactPhone && (
                        <p className="mt-1 text-sm text-red-500">
                          {errors.contactPhone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Media & Review */}
            {step === 4 && (
              <div className="space-y-6">
                <h3 className="text-lg font-medium text-yellow-400">
                  Event Media & Final Review
                </h3>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-yellow-400 mb-1">
                      Event Image*
                    </label>
                    <p className="text-xs text-gray-400 mb-2">
                      Current poster is kept unless you upload a new one.
                    </p>
                    <div className="border-2 border-dashed border-gray-700 rounded-lg p-6 text-center hover:border-yellow-500/50 transition-colors">
                      {previewUrl ? (
                        <div className="relative">
                          <Image
                            src={previewUrl}
                            alt="Event preview"
                            width={300}
                            height={200}
                            className="mx-auto h-48 object-cover rounded-lg"
                          />
                          <Button
                            type="button"
                            onClick={() => {
                              setPreviewUrl('');
                              setImg(null);
                            }}
                            className="absolute top-2 right-2 bg-black/70 rounded-full p-1 text-red-400 hover:text-red-500"
                          >
                            <X size={16} />
                          </Button>
                          <button
                            type="button"
                            onClick={() =>
                              document.getElementById('event-image')?.click()
                            }
                            className="absolute bottom-2 right-2 bg-black/70 text-yellow-400 text-xs px-2 py-1 rounded"
                          >
                            Replace
                          </button>
                        </div>
                      ) : (
                        <div
                          className="flex flex-col items-center justify-center py-6 cursor-pointer"
                          onClick={() =>
                            document.getElementById('event-image')?.click()
                          }
                        >
                          <Upload className="size-10 text-gray-400 mb-3" />
                          <p className="text-gray-400 mb-1">
                            Drag and drop an image, or{' '}
                            <span className="text-yellow-400">browse</span>
                          </p>
                          <p className="text-gray-500 text-sm">
                            Recommended: 1200 x 600px, JPEG or PNG
                          </p>
                        </div>
                      )}
                      <input
                        id="event-image"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                    {errors.image && (
                      <p className="mt-1 text-sm text-red-500">
                        {errors.image}
                      </p>
                    )}
                  </div>

                  {/* Event Summary Card */}
                  <div className="bg-gray-800/60 border border-gray-700 rounded-xl overflow-hidden mt-2">
                    <div className="px-5 py-4 border-b border-gray-700">
                      <h4 className="text-lg font-bold text-white leading-tight">
                        {formData.eventName || 'Untitled Event'}
                      </h4>
                      {formData.tagline && (
                        <p className="text-sm text-yellow-400/80 mt-0.5">{formData.tagline}</p>
                      )}
                      {formData.description && (
                        <p className="text-xs text-gray-400 mt-1.5 line-clamp-2">{descriptionToPlainText(formData.description)}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-px bg-gray-700">
                      {[
                        { label: 'Mode', value: formData.eventMode ? formData.eventMode.charAt(0).toUpperCase() + formData.eventMode.slice(1) : '—' },
                        { label: 'Type', value: formData.eventType ? formData.eventType.charAt(0).toUpperCase() + formData.eventType.slice(1) : '—' },
                        { label: 'Team size', value: formData.maxTeamSize ? `Up to ${formData.maxTeamSize}` : '—' },
                        { label: 'Max participants', value: formData.maxParticipants ? String(formData.maxParticipants) : 'Unlimited' },
                        { label: 'Start date', value: formData.eventStartDate || '—' },
                        { label: 'End date', value: formData.eventEndDate || '—' },
                        { label: 'Venue', value: formData.venue || '—' },
                        { label: 'Fee', value: formData.isPaidEvent ? `₹${formData.paymentAmount || '?'}` : 'Free' },
                        { label: 'Contact email', value: formData.contactEmail || '—' },
                        { label: 'Contact phone', value: formData.contactPhone || '—' },
                        { label: 'Event Website', value: formData.eventWebsite || '—' },
                        { label: 'Reg. Form', value: formData.form || '—' },
                        { label: 'WhatsApp', value: formData.whatsappLink || '—' },
                      ].map(({ label, value }) => (
                        <div key={label} className="bg-gray-800/80 px-4 py-3">
                          <p className="text-xs text-gray-500 mb-0.5">{label}</p>
                          <p className="text-sm text-white truncate">{value}</p>
                        </div>
                      ))}
                    </div>

                    {(formData.collegeStudentsOnly || formData.coreTeamOnly) && (
                      <div className="px-5 py-3 border-t border-gray-700 flex gap-2 flex-wrap">
                        {formData.collegeStudentsOnly && (
                          <span className="text-xs bg-yellow-500/15 text-yellow-400 border border-yellow-500/20 px-2 py-0.5 rounded-full">
                            College students only
                          </span>
                        )}
                        {formData.coreTeamOnly && (
                          <span className="text-xs bg-yellow-500/15 text-yellow-400 border border-yellow-500/20 px-2 py-0.5 rounded-full">
                            Core team only
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-4 py-3 text-yellow-400 text-sm">
                    Review all details carefully. Once submitted your event goes live immediately.
                  </div>
                </div>
              </div>
            )}
          </form>

          {/* Modal Footer */}
          <div className="sticky bottom-0 bg-gray-900 border-t border-yellow-500/30 p-4 flex justify-between">
            {step > 1 ? (
              <Button
                type="button"
                onClick={prevStep}
                className="px-4 py-2 flex items-center text-gray-300 hover:text-white transition-colors"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
            ) : (
              <Button
                type="button"
                onClick={onClose}
                className="my-2 mx-2 px-3 rounded-3xl border border-gray-700  text-gray-300 hover:text-white hover:border-gray-600 transition-colors"
              >
                Cancel
              </Button>
            )}

            {step < 4 ? (
              <Button
                type="button"
                onClick={nextStep}
                className="px-6 py-2 bg-yellow-500 text-black rounded-lg font-medium hover:bg-yellow-400 transition-colors flex items-center"
              >
                Zync It
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                type="submit"
                form="event-creation-form"
                disabled={isSubmitting}
                className={`px-6 py-2 bg-yellow-500 text-black rounded-lg font-medium hover:bg-yellow-400 transition-colors ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
              >
                {isSubmitting ? 'Updating...' : 'Update Event'}
              </Button>
            )}
          </div>
        </MagicCard>
      </Card>
      
      {/* Achievement Unlock Modal */}
      {unlockedBadge && (
        <AchievementUnlockModal
          isOpen={showAchievementModal}
          onClose={() => {
            setShowAchievementModal(false);
            setUnlockedBadge(null);
            if (closeAfterAchievement) {
              setCloseAfterAchievement(false);
              onClose();
            }
          }}
          badgeName={unlockedBadge.name}
          achievementCount={unlockedBadge.count}
          description={unlockedBadge.description}
          shareText={`🏆 I just unlocked the "${unlockedBadge.name}" badge on Zynvo! I've created ${unlockedBadge.count} amazing events. Join me and let's build an incredible campus community! 🎉 #Zynvo #EventCreator`}
        />
      )}

      {/* Announcement Prompt Modal */}
      {showAnnouncementPrompt && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60">
          <div className="bg-gray-900 p-6 rounded-lg border border-yellow-500 max-w-md w-full">
            <h3 className="text-xl text-yellow-400 font-bold mb-4">Application Date Extended!</h3>
            <p className="text-white mb-4">Would you like to post an announcement about this extension?</p>
            <Textarea
              value={announcementMsg}
              onChange={(e) => setAnnouncementMsg(e.target.value)}
              className="bg-gray-800 text-white border-gray-700 focus:border-yellow-500 mb-6"
            />
            <div className="flex justify-end space-x-4">
              <Button
                onClick={() => {
                  setShowAnnouncementPrompt(false);
                  if (onUpdateSuccess) onUpdateSuccess();
                  onClose();
                }}
                className="bg-gray-700 hover:bg-gray-600 text-white"
              >
                No, Skip
              </Button>
              <Button
                onClick={async () => {
                  try {
                    await axios.post(
                      `/api/v1/events/announcement/${eventId}`,
                      { Title: "Deadline Extended!", content: announcementMsg },
                      { headers: { authorization: `Bearer ${token}` } }
                    );
                    toast('Announcement posted!');
                  } catch(e) {
                    toast('Failed to post announcement');
                  }
                  setShowAnnouncementPrompt(false);
                  if (onUpdateSuccess) onUpdateSuccess();
                  onClose();
                }}
                className="bg-yellow-500 hover:bg-yellow-400 text-black"
              >
                Yes, Post It
              </Button>
            </div>
          </div>
        </div>
      )}

      <NoTokenModal isOpen={isModalOpen} onOpenChange={setIsModalOpen} />
    </div>
  );
};


export default EventEditModal;
