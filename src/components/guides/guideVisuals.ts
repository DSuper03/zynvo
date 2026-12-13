import {
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Code2,
  KeyRound,
  Megaphone,
  PenLine,
  ScanLine,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Guide } from '@/content/guides';

type GuideVisual = { Icon: LucideIcon; tag: string };

const GUIDE_VISUALS: Record<string, GuideVisual> = {
  'planning-a-college-event': { Icon: CalendarCheck, tag: 'Event planning' },
  'college-event-budget': { Icon: Wallet, tag: 'Budgets' },
  'college-event-registration': { Icon: ClipboardList, tag: 'Registration' },
  'event-check-in-runbook': { Icon: ScanLine, tag: 'Event day' },
  'choosing-a-college-club': { Icon: Users, tag: 'For students' },
  'club-recruitment-plan': { Icon: UserPlus, tag: 'Recruitment' },
  'hackathon-organizer-checklist': { Icon: Code2, tag: 'Hackathons' },
  'campus-event-promotion': { Icon: Megaphone, tag: 'Promotion' },
  'writing-an-event-recap': { Icon: PenLine, tag: 'Recaps' },
  'college-club-handover': { Icon: KeyRound, tag: 'Club handover' },
};

export function guideVisual(slug: string): GuideVisual {
  return GUIDE_VISUALS[slug] ?? { Icon: BookOpen, tag: 'Guide' };
}

/** Rough reading time at ~200 words per minute. */
export function guideReadingMinutes(guide: Guide): number {
  const words = guide.sections
    .flatMap((section) => [
      section.heading,
      ...section.paragraphs,
      ...(section.checklist ?? []),
    ])
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
