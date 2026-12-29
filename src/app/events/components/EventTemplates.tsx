import {
  Code2,
  Presentation,
  Mic,
  Trophy,
  Music,
  Volleyball,
  Users,
  Building2,
  Cpu,
  Plus,
  type LucideIcon,
} from 'lucide-react';
import type { Eventtype } from '@/types/global-Interface';

type Template = {
  title: string;
  description: string;
  icon: LucideIcon;
  fields: string[];
  questions: string[];
  teams?: boolean;
  prizes?: boolean;
};
export const templates: Record<Eventtype, Template> = {
  hackathon: {
    title: 'Hackathon',
    description: 'Teams, tracks & prizes',
    icon: Code2,
    fields: ['Tracks', 'Problem statement', 'Submission deadline'],
    questions: ['Team name', 'GitHub profile URL', 'Preferred role'],
    teams: true,
    prizes: true,
  },
  workshop: {
    title: 'Workshop',
    description: 'Skills & prerequisites',
    icon: Presentation,
    fields: [
      'Instructor',
      'Skill level',
      'Prerequisites',
      'Learning outcomes',
      'Certificate availability',
    ],
    questions: ['Experience level', 'Can you bring a laptop?'],
  },
  seminar: {
    title: 'Seminar',
    description: 'Speakers, talks & Q&A',
    icon: Mic,
    fields: ['Speaker', 'Designation', 'Session format', 'Q&A details'],
    questions: ['Question for the speaker'],
  },
  competition: {
    title: 'Competition',
    description: 'Quizzes, rounds & judging',
    icon: Trophy,
    fields: [
      'Competition format',
      'Rounds',
      'Judging criteria',
      'Tie-break rules',
    ],
    questions: ['Team name', 'Quiz category'],
    teams: true,
    prizes: true,
  },
  cultural: {
    title: 'Cultural',
    description: 'Performances & auditions',
    icon: Music,
    fields: ['Performance format', 'Time per act', 'Audition details'],
    questions: ['Performance category', 'Audition URL'],
    teams: true,
    prizes: true,
  },
  sports: {
    title: 'Sports',
    description: 'Squads & fixtures',
    icon: Volleyball,
    fields: ['Sport', 'Tournament format', 'Substitutes', 'Fixtures'],
    questions: ['Team name', 'Squad roster'],
    teams: true,
    prizes: true,
  },
  induction: {
    title: 'Club induction',
    description: 'Roles & applications',
    icon: Users,
    fields: ['Open roles', 'Eligibility', 'Selection process'],
    questions: ['Preferred role', 'Portfolio URL', 'Why this club?'],
  },
  conference: {
    title: 'Conference',
    description: 'Sessions & speakers',
    icon: Building2,
    fields: ['Keynote speakers', 'Tracks', 'Agenda'],
    questions: ['Preferred track', 'Organization'],
  },
  technical: {
    title: 'Technical',
    description: 'Projects & tools',
    icon: Cpu,
    fields: ['Topic', 'Tools required', 'Prerequisites'],
    questions: ['Experience level', 'Project URL'],
    teams: true,
    prizes: true,
  },
  others: {
    title: 'Other',
    description: 'Start from scratch',
    icon: Plus,
    fields: ['Additional information'],
    questions: [],
    teams: true,
    prizes: true,
  },
};
export type Details = Record<string, string>;
export function TemplatePicker({
  value,
  choose,
}: {
  value: string;
  choose: (key: Eventtype) => void;
}) {
  return (
    <section>
      <h3 className="text-xl font-bold text-white">What are you organizing?</h3>
      <p className="mb-4 mt-1 text-sm text-zinc-400">
        Choose a template to customize the details and registration questions.
      </p>
      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(templates) as Eventtype[]).map((key) => {
          const { title, description, icon: Icon } = templates[key];
          return (
            <button
              type="button"
              key={key}
              aria-pressed={value === key}
              onClick={() => choose(key)}
              className={
                'flex flex-col gap-2 rounded-xl border p-3 text-left sm:flex-row sm:items-center ' +
                (value === key
                  ? 'border-yellow-400 bg-yellow-400/10'
                  : 'border-zinc-700 bg-zinc-900 hover:border-yellow-500')
              }
            >
              <Icon aria-hidden className="size-5 shrink-0 text-yellow-400" />
              <span>
                <strong className="block text-sm text-white">{title}</strong>
                <span className="text-xs text-zinc-400">{description}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
export function TemplateFields({
  kind,
  details,
  update,
}: {
  kind: string;
  details: Details;
  update: (d: Details) => void;
}) {
  const template = templates[kind as Eventtype];
  if (!template?.fields) return null;
  return (
    <section className="space-y-4">
      <h3 className="font-semibold text-yellow-400">
        {template.title} details
      </h3>
      <p className="text-xs text-zinc-400">
        Optional. Students will see completed fields on the event page.
      </p>
      {template.fields.map((label) => (
        <label key={label} className="block text-sm text-zinc-200">
          {label}
          <input
            maxLength={300}
            placeholder={
              label === 'Competition format'
                ? 'e.g. Quiz, debate or case study'
                : undefined
            }
            className="mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-white focus:border-yellow-400"
            value={details[label] || ''}
            onChange={(e) => update({ ...details, [label]: e.target.value })}
          />
        </label>
      ))}
    </section>
  );
}
export function TemplateSummary({ details }: { details?: Details | null }) {
  const fields = Object.entries(details || {}).filter(
    ([, value]) => typeof value === 'string' && value.trim()
  );
  if (!fields.length) return null;
  return (
    <dl className="my-4 divide-y divide-zinc-700 rounded-xl border border-zinc-700 bg-zinc-900 p-4">
      {fields.map(([label, value]) => (
        <div key={label} className="py-2">
          <dt className="text-xs font-semibold text-yellow-400">{label}</dt>
          <dd className="break-words text-sm text-white">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
