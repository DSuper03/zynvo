'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  ScanLine,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type ToolkitGuide = {
  slug: string;
  title: string;
  summary: string;
  tag: string;
  Icon: LucideIcon;
  tilt: number;
};

const TOOLKIT_GUIDES: ToolkitGuide[] = [
  {
    slug: 'planning-a-college-event',
    title: 'Plan a college event',
    summary: 'A brief, runbook, and clear public information.',
    tag: 'Organizers',
    Icon: CalendarCheck,
    tilt: -3,
  },
  {
    slug: 'choosing-a-college-club',
    title: 'Choose a club',
    summary: 'Questions to ask before committing your time.',
    tag: 'Students',
    Icon: Users,
    tilt: 2,
  },
  {
    slug: 'event-check-in-runbook',
    title: 'Run check-in',
    summary: 'Prepare volunteers and record actual attendance.',
    tag: 'Event day',
    Icon: ScanLine,
    tilt: -1.5,
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30, rotate: 0 },
  show: ({ index, tilt }: { index: number; tilt: number }) => ({
    opacity: 1,
    y: 0,
    rotate: tilt,
    transition: {
      duration: 0.5,
      delay: index * 0.08,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

const TICKER = [
  'Event budgets',
  'Registration forms',
  'Check-in desks',
  'Club recruitment',
  'Hackathons',
  'Event recaps',
  'Club handovers',
  'Promotion plans',
];

export default function CampusToolkit() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="campus-toolkit"
      aria-labelledby="home-guides-title"
      className="relative overflow-hidden bg-black py-14 text-white sm:py-16"
    >
      {/* Ticker of guide topics; purely decorative. */}
      <div
        aria-hidden="true"
        className="-rotate-1 border-y-2 border-black bg-yellow-300 py-2 text-black"
      >
        <div className="flex w-max animate-marquee gap-8 whitespace-nowrap motion-reduce:animate-none">
          {[...TICKER, ...TICKER].map((topic, index) => (
            <span
              key={`${topic}-${index}`}
              className="flex items-center gap-8 text-sm font-black uppercase tracking-wider"
            >
              {topic}
              <span className="h-2 w-2 rotate-45 bg-black" />
            </span>
          ))}
        </div>
      </div>

      <div className="relative mx-auto mt-10 max-w-6xl px-5">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="inline-flex -rotate-2 rounded-md bg-yellow-300 px-2.5 py-1 text-xs font-black uppercase tracking-widest text-black">
              The campus toolkit
            </p>
            <h2
              id="home-guides-title"
              className="mt-4 text-3xl font-black leading-[1.05] tracking-tight sm:text-5xl"
            >
              Good plans make{' '}
              <span className="text-yellow-300">better campus days.</span>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-white/70">
              Short, original playbooks with checklists for students and club
              organizers.
            </p>
          </div>

          <div className="flex items-end gap-4">
            <span
              aria-hidden="true"
              className="relative hidden h-28 w-28 shrink-0 overflow-hidden rounded-full border-2 border-yellow-300 bg-yellow-300 md:block"
            >
              <Image
                src="/peeps/peep-laptop.svg"
                alt=""
                width={240}
                height={324}
                className="absolute -bottom-1 left-1/2 h-auto w-[92%] -translate-x-1/2"
              />
            </span>
            <Link
              href="/guides"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-yellow-300 px-5 py-2.5 text-sm font-bold text-yellow-300 transition-colors hover:bg-yellow-300 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              All campus guides
              <ArrowRight
                aria-hidden="true"
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        <motion.ul
          {...(reduceMotion
            ? { initial: false, animate: 'show' }
            : {
                initial: 'hidden',
                whileInView: 'show',
                viewport: { once: true, amount: 0.2 },
              })}
          className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 py-4 [scrollbar-width:none] sm:mx-0 sm:mt-10 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 sm:py-0"
        >
          {TOOLKIT_GUIDES.map(
            ({ slug, title, summary, tag, Icon, tilt }, index) => (
              <motion.li
                key={slug}
                custom={{ index, tilt }}
                variants={cardVariants}
                whileHover={reduceMotion ? undefined : { rotate: 0 }}
                className="w-[78%] shrink-0 snap-center list-none sm:w-auto"
              >
                <Link
                  href={'/guides/' + slug}
                  className="group relative flex h-full flex-col rounded-2xl border-2 border-black bg-yellow-300 p-5 text-black shadow-[6px_6px_0_rgba(253,224,71,0.35)] transition duration-200 hover:-translate-y-1.5 hover:bg-yellow-400 hover:shadow-[10px_10px_0_rgba(253,224,71,0.45)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white motion-reduce:transition-none"
                >
                  <span className="flex items-start justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-black text-yellow-300 transition-transform duration-200 group-hover:-rotate-6">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-4xl font-black leading-none text-black/15">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </span>
                  <span className="mt-5 text-[11px] font-black uppercase tracking-widest text-black/60">
                    {tag}
                  </span>
                  <h3 className="mt-1 text-xl font-black leading-tight">
                    {title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-6 text-black/75">
                    {summary}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-black underline decoration-2 underline-offset-4">
                    Read the guide
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              </motion.li>
            )
          )}
        </motion.ul>
      </div>
    </section>
  );
}
