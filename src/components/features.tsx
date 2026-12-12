'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { motion, useReducedMotion } from 'framer-motion';
import { BentoGrid, BentoGridItem } from '@/components/ui/bento-grid';
import {
  Users,
  Calendar,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  Compass,
  MapPin,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import {
  isUsableDiscoverImage,
  type DiscoverPostPreview,
} from '@/app/discover/discoverImages';

// Custom Skeletons for Bento Grid Items

const HeroSkeleton = () => (
  <div className="flex h-full min-h-[380px] flex-col justify-between rounded-3xl bg-yellow-300 p-6 text-left">
    <div>
      <p className="text-xs font-bold uppercase tracking-widest text-black/70">
        Find your interests
      </p>
      <h3 className="mt-3 text-2xl font-black text-black">
        There is more than one way to belong.
      </h3>
      <p className="mt-3 text-sm leading-6 text-black/75">
        Read club descriptions, explore their public events, and decide where
        you would like to contribute.
      </p>
    </div>
    <ul className="my-6 grid grid-cols-2 gap-3 text-sm font-semibold text-black">
      {[
        'Technology',
        'Dance',
        'Entrepreneurship',
        'Gaming',
        'Debate',
        'Culture',
      ].map((interest) => (
        <li
          key={interest}
          className="rounded-xl border-2 border-black px-4 py-3 transition-colors hover:bg-black hover:text-yellow-300"
        >
          {interest}
        </li>
      ))}
    </ul>
    <Link
      href="/clubs"
      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-black px-5 text-sm font-bold text-yellow-300 transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0_rgba(0,0,0,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-yellow-300"
    >
      Explore real club listings
    </Link>
  </div>
);

const DiscoveryLinks = () => (
  <div className="grid h-full grid-cols-2 gap-3">
    {[
      ['Events', 'Read the details', '/events'],
      ['Clubs', 'Find your circle', '/clubs'],
      ['Guides', 'Plan with a checklist', '/guides'],
      ['About', 'Meet Zynvo', '/about'],
    ].map(([title, description, href]) => (
      <Link
        key={href}
        href={href}
        className="flex flex-col justify-center rounded-2xl bg-yellow-300 p-4 text-black transition hover:-translate-y-0.5 hover:bg-yellow-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        <span className="text-lg font-black">{title}</span>
        <span className="mt-2 text-xs font-medium text-black/70">
          {description}
        </span>
      </Link>
    ))}
  </div>
);
const EventDiscovery = () => (
  <Link
    href="/events"
    className="group/event flex h-full flex-col justify-between rounded-3xl bg-yellow-300 p-6 text-black transition-colors hover:bg-yellow-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
  >
    <Calendar
      aria-hidden="true"
      className="h-10 w-10 transition-transform group-hover/event:-rotate-6"
    />
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest">
        Real campus listings
      </p>
      <h3 className="mt-3 text-2xl font-black">
        Find your next campus moment.
      </h3>
      <p className="mt-3 text-sm leading-6 text-black/75">
        Read organizer descriptions, dates, and venues before you register.
      </p>
      <span className="mt-5 inline-block text-sm font-semibold underline underline-offset-4">
        Browse events &rarr;
      </span>
    </div>
  </Link>
);

const FeaturesSkeleton = () => (
  <div className="flex h-full flex-col justify-center gap-3 rounded-3xl bg-yellow-300 p-6 text-black">
    <p className="mb-2 text-xs font-bold uppercase tracking-widest text-black/70">
      Bring a plan to life
    </p>
    {[
      'Publish clear event details',
      'Review registration requests',
      'Prepare entry tickets',
      'Record check-ins',
    ].map((task) => (
      <div
        key={task}
        className="flex items-center gap-3 rounded-xl border-2 border-black/10 p-3 text-sm font-semibold"
      >
        <BadgeCheck
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-black"
        />
        {task}
      </div>
    ))}
    <Link
      className="mt-3 text-sm font-bold underline decoration-2 underline-offset-4 hover:decoration-black/40"
      href="/guides/planning-a-college-event"
    >
      Start with a planning guide
    </Link>
  </div>
);

const ClubRoomSkeleton = () => (
  <div className="flex h-full flex-col justify-center rounded-3xl bg-yellow-300 p-6 text-black">
    <Users aria-hidden="true" className="mb-5 h-10 w-10 text-black" />
    <h3 className="text-xl font-black">Start with something you share.</h3>
    <p className="mt-3 text-sm leading-7 text-black/75">
      Find a club around an interest, attend an open activity, and get to know
      the people behind it.
    </p>
    <Link
      href="/guides/choosing-a-college-club"
      className="mt-5 text-sm font-bold underline decoration-2 underline-offset-4 hover:decoration-black/40"
    >
      Questions to ask before joining
    </Link>
  </div>
);

type FeaturesProps = {
  discoverPosts?: DiscoverPostPreview[];
};

const fallbackDiscoverPosts: DiscoverPostPreview[] = [
  {
    id: 'fallback-1',
    title: 'Campus life on Zynvo',
    description:
      'Discover what students are sharing across clubs, events, and campus communities.',
    image: '/posters/1.png',
    authorName: 'Zynvo',
    clubName: 'Discover',
    collegeName: '',
  },
  {
    id: 'fallback-2',
    title: 'Events worth showing up for',
    description:
      'Find the next meetup, hackathon, workshop, or cultural moment from your campus.',
    image: '/posters/2.png',
    authorName: 'Zynvo',
    clubName: 'Events',
    collegeName: '',
  },
  {
    id: 'fallback-3',
    title: 'Posts from your people',
    description: 'Stay close to the communities that make college feel alive.',
    image: '/posters/3.png',
    authorName: 'Zynvo',
    clubName: 'Campus',
    collegeName: '',
  },
  {
    id: 'fallback-4',
    title: 'Everything in one feed',
    description: 'The freshest campus updates, all in one place.',
    image: '/posters/4.png',
    authorName: 'Zynvo',
    clubName: 'Feed',
    collegeName: '',
  },
];

const Features = ({ discoverPosts = fallbackDiscoverPosts }: FeaturesProps) => {
  const heroRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const reduceMotion = useReducedMotion();
  const rise = (delay = 0) =>
    reduceMotion
      ? {}
      : {
          initial: { y: 20, opacity: 0 },
          whileInView: { y: 0, opacity: 1 },
          viewport: { once: true, amount: 0.5 },
          transition: { duration: 0.5, delay },
        };

  useEffect(() => {
    setIsVisible(true);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    if (heroRef.current) {
      observer.observe(heroRef.current);
    }

    return () => {
      if (heroRef.current) {
        observer.unobserve(heroRef.current);
      }
    };
  }, []);

  // Define BentoGrid items
  const items = [
    {
      title: 'Discover Clubs',
      description: (
        <span className="text-sm text-white/70">
          Find and join communities that match your vibe.
        </span>
      ),
      header: <HeroSkeleton />,
      className: 'md:col-span-2 md:row-span-2',
      icon: <Compass aria-hidden="true" className="h-4 w-4 text-yellow-300" />,
    },
    {
      title: 'Explore Zynvo',
      description: (
        <span className="text-sm text-white/70">
          Public information, useful guides, and clear next steps.
        </span>
      ),
      header: <DiscoveryLinks />,
      className: 'md:col-span-1',
      icon: <MapPin aria-hidden="true" className="h-4 w-4 text-yellow-300" />,
    },
    {
      title: 'Never Miss Events',
      description: (
        <span className="text-sm text-white/70">
          All your campus events in one place.
        </span>
      ),
      header: <EventDiscovery />,
      className: 'md:col-span-1',
      icon: <Calendar aria-hidden="true" className="h-4 w-4 text-yellow-300" />,
    },
    {
      title: 'Find Your Tribe',
      description: (
        <span className="text-sm text-white/70">
          Connect with like-minded peers.
        </span>
      ),
      header: <ClubRoomSkeleton />,
      className: 'md:col-span-1',
      icon: <Users aria-hidden="true" className="h-4 w-4 text-yellow-300" />,
    },
    {
      title: 'Organizer tools',
      description: (
        <span className="text-sm text-white/70">
          Powerful tools to manage your community.
        </span>
      ),
      header: <FeaturesSkeleton />,
      className: 'md:col-span-1',
      icon: (
        <ClipboardCheck
          aria-hidden="true"
          className="h-4 w-4 text-yellow-300"
        />
      ),
    },
    {
      title: 'Your Campus Community',
      description: (
        <span className="text-sm text-white/70">
          Discover the people and activities behind campus life.
        </span>
      ),
      header: (
        <div className="relative h-full w-full overflow-hidden rounded-3xl">
          <Image
            src="/avatars/crowd1.png"
            alt="Campus community"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
      ),
      className: 'md:col-span-1',
      icon: (
        <Building2 aria-hidden="true" className="h-4 w-4 text-yellow-300" />
      ),
    },
  ];

  return (
    <section
      ref={heroRef}
      className="relative min-h-screen overflow-hidden bg-yellow-300 py-10 sm:py-16 md:py-24"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-12 space-y-4 text-center sm:mb-16">
          <motion.div
            {...rise()}
            className="flex items-center justify-center gap-2"
          >
            <span className="rounded-full bg-black px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-yellow-300 shadow-lg">
              The Campus Super App
            </span>
          </motion.div>

          <motion.h2
            {...rise(0.1)}
            className="text-balance text-3xl font-black text-black sm:text-5xl md:text-6xl"
          >
            Everything happening on campus.
            <br />
            <span className="relative inline-block -rotate-1 bg-black px-3 text-yellow-300">
              Finally in one place.
            </span>
          </motion.h2>

          <motion.p
            {...rise(0.2)}
            className="mx-auto max-w-2xl text-base font-medium leading-relaxed text-black/75 sm:text-lg"
          >
            Discover clubs, register for events, find your community, and make
            college more than just classes.
          </motion.p>
        </div>

        {/* Responsive BentoGrid */}
        <BentoGrid className="mx-auto grid max-w-6xl grid-cols-1 gap-6 text-black sm:grid-cols-2 md:auto-rows-[24rem] md:grid-cols-3">
          {items.map((item, i) => (
            <BentoGridItem
              key={i}
              title={item.title}
              description={item.description}
              header={item.header}
              className={cn(
                '[&>p:text-sm] sm:[&>p:text-base] rounded-3xl bg-black border-none shadow-none transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgba(0,0,0,0.3)] motion-reduce:hover:translate-y-0',
                item.className
              )}
              icon={item.icon}
            />
          ))}
        </BentoGrid>
      </div>
    </section>
  );
};

export default Features;
