'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { BentoGrid, BentoGridItem } from '@/components/ui/bento-grid';
import {
  Users,
  Calendar,
  BookOpen,
  Sparkles,
  Star,
  TrendingUp,
  Globe,
  BadgeCheck,
  MessageCircle,
  Activity,
  Search,
  Zap,
  Heart,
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
  <div className="flex h-full min-h-[380px] flex-col justify-between rounded-3xl bg-[#FEF6D6] p-6 text-left">
    <div>
      <p className="text-xs font-bold uppercase tracking-widest text-yellow-700">
        Find your interests
      </p>
      <h3 className="mt-3 text-2xl font-semibold text-zinc-900">
        There is more than one way to belong.
      </h3>
      <p className="mt-3 text-sm leading-6 text-zinc-600">
        Read club descriptions, explore their public events, and decide where
        you would like to contribute.
      </p>
    </div>
    <ul className="my-6 grid grid-cols-2 gap-3 text-sm text-zinc-800">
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
          className="rounded-xl border border-zinc-200 bg-white px-4 py-3"
        >
          {interest}
        </li>
      ))}
    </ul>
    <Link
      href="/clubs"
      className="inline-flex min-h-11 items-center justify-center rounded-xl bg-black px-5 text-sm font-semibold text-yellow-300 hover:bg-zinc-800"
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
        className="flex flex-col justify-center rounded-2xl bg-white p-4 text-zinc-900 hover:bg-yellow-50"
      >
        <span className="text-lg font-semibold">{title}</span>
        <span className="mt-2 text-xs text-zinc-600">{description}</span>
      </Link>
    ))}
  </div>
);
const EventDiscovery = () => (
  <Link
    href="/events"
    className="flex h-full flex-col justify-between rounded-3xl bg-yellow-100 p-6 text-zinc-950"
  >
    <Calendar className="h-10 w-10" />
    <div>
      <p className="text-xs font-semibold uppercase tracking-widest">
        Real campus listings
      </p>
      <h3 className="mt-3 text-2xl font-semibold">
        Find your next campus moment.
      </h3>
      <p className="mt-3 text-sm leading-6 text-zinc-700">
        Read organizer descriptions, dates, and venues before you register.
      </p>
      <span className="mt-5 inline-block text-sm font-semibold underline underline-offset-4">
        Browse events ?
      </span>
    </div>
  </Link>
);

const FeaturesSkeleton = () => (
  <div className="flex h-full flex-col justify-center gap-3 rounded-3xl bg-zinc-100 p-6 text-zinc-900">
    <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-zinc-500">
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
        className="flex items-center gap-3 rounded-xl bg-white p-3 text-sm"
      >
        <BadgeCheck className="h-4 w-4 shrink-0 text-yellow-700" />
        {task}
      </div>
    ))}
    <Link
      className="mt-3 text-sm font-semibold underline underline-offset-4"
      href="/guides/planning-a-college-event"
    >
      Start with a planning guide
    </Link>
  </div>
);

const ClubRoomSkeleton = () => (
  <div className="flex h-full flex-col justify-center rounded-3xl bg-yellow-50 p-6 text-zinc-900">
    <Users className="mb-5 h-10 w-10 text-yellow-700" />
    <h3 className="text-xl font-semibold">Start with something you share.</h3>
    <p className="mt-3 text-sm leading-7 text-zinc-600">
      Find a club around an interest, attend an open activity, and get to know
      the people behind it.
    </p>
    <Link
      href="/guides/choosing-a-college-club"
      className="mt-5 text-sm font-semibold underline underline-offset-4"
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
        <span className="text-sm text-white">
          Find and join communities that match your vibe.
        </span>
      ),
      header: <HeroSkeleton />,
      className: 'md:col-span-2 md:row-span-2',
      icon: <Sparkles className="h-4 w-4 text-yellow-600" />,
    },
    {
      title: 'Explore Zynvo',
      description: (
        <span className="text-sm text-slate-200">
          Public information, useful guides, and clear next steps.
        </span>
      ),
      header: <DiscoveryLinks />,
      className: 'md:col-span-1',
      icon: <Activity className="h-4 w-4 text-sky-500" />,
    },
    {
      title: 'Never Miss Events',
      description: (
        <span className="text-sm text-slate-200">
          All your campus events in one place.
        </span>
      ),
      header: <EventDiscovery />,
      className: 'md:col-span-1',
      icon: <Calendar className="h-4 w-4 text-pink-500" />,
    },
    {
      title: 'Find Your Tribe',
      description: (
        <span className="text-sm text-slate-200">
          Connect with like-minded peers.
        </span>
      ),
      header: <ClubRoomSkeleton />,
      className: 'md:col-span-1',
      icon: <Users className="h-4 w-4 text-rose-500" />,
    },
    {
      title: 'Organizer tools',
      description: (
        <span className="text-sm text-slate-200 ">
          Powerful tools to manage your community.
        </span>
      ),
      header: <FeaturesSkeleton />,
      className: 'md:col-span-1',
      icon: <Zap className="h-4 w-4 text-purple-500" />,
    },
    {
      title: 'Your Campus Community',
      description: (
        <span className="text-sm text-slate-200">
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
      icon: <Users className="h-4 w-4 text-yellow-600" />,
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
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="flex items-center justify-center gap-2"
          >
            <span className="rounded-full bg-black px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-yellow-300 shadow-lg">
              The Campus Super App
            </span>
          </motion.div>

          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-balance text-3xl font-black text-slate-900 sm:text-5xl md:text-6xl"
          >
            Everything happening on campus.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-800 to-slate-600">
              Finally in one place.
            </span>
          </motion.h2>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mx-auto max-w-2xl text-base font-medium leading-relaxed text-slate-800 sm:text-lg"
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
                '[&>p:text-sm] sm:[&>p:text-base] rounded-3xl bg-black border-none shadow-none hover:bg-white/60 transition-colors duration-300',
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
