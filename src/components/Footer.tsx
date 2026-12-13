'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Play,
  Twitter,
} from 'lucide-react';
import { FaGooglePlay } from 'react-icons/fa';
import { motion, useReducedMotion } from 'framer-motion';
import { PLAY_STORE_URL, APP_DOWNLOAD_PATH } from '@/lib/playstore';
import type { DiscoverPostPreview } from '@/app/discover/discoverImages';

// ─── CONFIGURE YOUR SOCIAL POSTS HERE ────────────────────────────────────────
// Thumbnails are the reels' own cover frames, self-hosted under /public/social
// so the footer never depends on Instagram's embed iframes.
const instagramPosts = [
  {
    id: 'ig1',
    permalink: 'https://www.instagram.com/reel/DQjEXRrkWvA/',
    thumbnail: '/social/reel-zynvo-is-here.webp',
    title: 'Zynvo is here',
    caption: 'What began as a fun idea is now a campus-wide launch.',
    date: 'Nov 2025',
  },
  {
    id: 'ig2',
    permalink: 'https://www.instagram.com/reel/DUNkZWukZUe/',
    thumbnail: '/social/reel-club-head.webp',
    title: 'Last warning to my club head',
    caption:
      "We swear this isn't a promo. Founder-mode skits, straight from the team.",
    date: 'Feb 2026',
  },
  {
    id: 'ig3',
    permalink: 'https://www.instagram.com/reel/DUflpyJEbRn/',
    thumbnail: '/social/reel-club-life.webp',
    title: 'Club life, minus the chaos',
    caption: 'Club members juggling everything at once. Is there a better way?',
    date: 'Feb 2026',
  },
];

const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    handle: '@zynvo.social',
    href: 'https://www.instagram.com/zynvo.social/',
    Icon: Instagram,
  },
  {
    label: 'LinkedIn',
    handle: 'Zynvo',
    href: 'https://www.linkedin.com/company/dsuper03',
    Icon: Linkedin,
  },
  {
    label: 'X / Twitter',
    handle: '@Zynvonow',
    href: 'https://x.com/Zynvonow',
    Icon: Twitter,
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────────

const productLinks = [
  { label: 'For Students', href: '/for-students' },
  { label: 'For Clubs', href: '/for-clubs' },
  { label: 'For Colleges', href: '/for-colleges' },
  { label: 'Campus Event App', href: '/campus-event-app' },
  { label: 'Club Management', href: '/club-management-software' },
  { label: 'Engagement Platform', href: '/student-engagement-platform' },
  { label: 'Events', href: '/events' },
  { label: 'Get the App', href: APP_DOWNLOAD_PATH },
];
const resourceLinks = [
  { label: 'Campus Guides', href: '/guides' },
  { label: 'About Zynvo', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Open Roles', href: '/#open-roles' },
  { label: 'Founders', href: '/founders' },
  { label: 'Contact', href: '/contact' },
  { label: 'Campus Stories', href: '/testimonials' },
  { label: 'Privacy', href: '/privacy' },
];

const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
];

const onYellowFocus =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 focus-visible:ring-offset-yellow-300';
const onBlackFocus =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black';

const reelVariants = {
  hidden: { opacity: 0, y: 28 },
  show: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      delay: index * 0.08,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

type FooterProps = {
  discoverPosts?: DiscoverPostPreview[];
  /** Show the "Follow our journey" social showcase above the footer. */
  showJourney?: boolean;
};

function FollowOurJourney() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="follow-our-journey"
      aria-labelledby="follow-our-journey-title"
      className="relative overflow-hidden bg-black px-5 py-16 text-white sm:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.25em] text-yellow-300">
              <span aria-hidden="true" className="h-0.5 w-8 bg-yellow-300" />
              Behind the scenes
            </p>
            <h2
              id="follow-our-journey-title"
              className="mt-4 text-4xl font-black leading-none tracking-tight sm:text-6xl"
            >
              Follow our journey
            </h2>
            <p className="mt-4 text-base leading-7 text-white/70">
              Stay connected. See what we&apos;re building, sharing, and
              celebrating with campuses across India.
            </p>
          </div>

          <ul
            className="flex flex-wrap gap-3"
            aria-label="Zynvo on social media"
          >
            {SOCIAL_LINKS.map(({ label, handle, href, Icon }) => (
              <li key={href}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group inline-flex items-center gap-3 rounded-full border-2 border-white/15 py-2 pl-2 pr-4 transition-colors hover:border-yellow-300 hover:bg-yellow-300 hover:text-black ${onBlackFocus}`}
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-yellow-300 text-black transition-colors group-hover:bg-black group-hover:text-yellow-300">
                    <Icon aria-hidden="true" className="h-4 w-4" />
                  </span>
                  <span className="text-left leading-tight">
                    <span className="block text-sm font-bold">{label}</span>
                    <span className="block text-xs text-white/60 group-hover:text-black/70">
                      {handle}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <motion.ul
          aria-label="Latest reels"
          {...(reduceMotion
            ? { initial: false, animate: 'show' }
            : {
                initial: 'hidden',
                whileInView: 'show',
                viewport: { once: true, amount: 0.15 },
              })}
          className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:py-0 lg:grid-cols-4"
        >
          {instagramPosts.map((post, index) => (
            <motion.li
              key={post.id}
              className="w-[72%] shrink-0 snap-start sm:w-auto"
              custom={index}
              variants={reelVariants}
            >
              <a
                href={post.permalink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Watch "${post.title}" on Instagram`}
                className={`group relative block aspect-[9/14] overflow-hidden rounded-3xl border-2 border-white/10 bg-neutral-900 transition duration-300 hover:-translate-y-1.5 hover:border-yellow-300 ${onBlackFocus}`}
              >
                <Image
                  src={post.thumbnail}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                  className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-black/10"
                />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-yellow-300 backdrop-blur">
                  <Instagram aria-hidden="true" className="h-3.5 w-3.5" />
                  Reel · {post.date}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-yellow-300 text-black shadow-[0_10px_30px_rgba(0,0,0,0.5)] transition-transform duration-300 group-hover:scale-110"
                >
                  <Play className="ml-0.5 h-6 w-6 fill-black" />
                </span>
                <span className="absolute inset-x-0 bottom-0 p-4">
                  <span className="block text-lg font-black leading-tight text-white">
                    {post.title}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-xs leading-5 text-white/70">
                    {post.caption}
                  </span>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-yellow-300">
                    Watch on Instagram
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </span>
                </span>
              </a>
            </motion.li>
          ))}

          <motion.li
            custom={instagramPosts.length}
            variants={reelVariants}
            className="w-[72%] shrink-0 snap-start sm:w-auto"
          >
            <a
              href="https://www.instagram.com/zynvo.social/"
              target="_blank"
              rel="noopener noreferrer"
              className={`group relative flex aspect-[9/14] flex-col overflow-hidden rounded-3xl border-2 border-yellow-300 bg-yellow-300 p-5 text-black transition duration-300 hover:-translate-y-1.5 hover:bg-yellow-400 ${onBlackFocus}`}
            >
              <span className="text-xs font-black uppercase tracking-[0.2em]">
                @zynvo.social
              </span>
              <span className="mt-3 text-3xl font-black leading-none tracking-tight">
                More reels, memes &amp; campus drops.
              </span>
              <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-black px-4 py-2 text-sm font-bold text-yellow-300 transition-transform group-hover:translate-x-1">
                Follow on Instagram
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </span>
              <Image
                src="/peeps/peep-phone.svg"
                alt=""
                width={240}
                height={324}
                className="pointer-events-none absolute -bottom-2 right-0 h-auto w-3/5 transition-transform duration-300 group-hover:-translate-y-1"
              />
            </a>
          </motion.li>
        </motion.ul>
      </div>
    </section>
  );
}

function FooterLinkColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div>
      <h3 className="text-xs font-black uppercase tracking-[0.2em] text-black">
        {title}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {links.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`group inline-flex items-center gap-1.5 rounded text-sm font-semibold text-black/75 transition-colors hover:text-black ${onYellowFocus}`}
            >
              <span className="bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-200 [background-image:linear-gradient(black,black)] group-hover:bg-[length:100%_2px]">
                {item.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function FooterWithSocial({ showJourney = true }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const onSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email) setSubscribed(true);
  };

  return (
    <>
      {showJourney && <FollowOurJourney />}

      <footer className="relative overflow-hidden bg-yellow-300 text-black">
        <div className="mx-auto max-w-6xl px-5 pt-16 sm:pt-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)]">
            {/* ── Brand + newsletter ── */}
            <div className="max-w-sm">
              <Link
                href="/"
                className={`inline-flex items-center gap-2.5 rounded-xl ${onYellowFocus}`}
              >
                <Image
                  src="/zynvo-new-logo.png"
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-xl border-2 border-black object-cover"
                />
                <span className="text-xl font-black tracking-tight">Zynvo</span>
              </Link>

              <h2 className="mt-6 text-2xl font-black leading-tight">
                Stay in the loop.
              </h2>
              <p className="mt-2 text-sm font-medium leading-6 text-black/75">
                The latest events, clubs, and campus activities. LinkedIn for
                the journey before LinkedIn, without the noise.
              </p>

              {subscribed ? (
                <p
                  role="status"
                  className="mt-5 rounded-2xl border-2 border-black bg-black px-4 py-3 text-sm font-bold text-yellow-300"
                >
                  You&apos;re subscribed. Welcome aboard!
                </p>
              ) : (
                <form
                  onSubmit={onSubscribe}
                  className="mt-5 flex flex-col gap-2 sm:flex-row"
                >
                  <label htmlFor="footer-email" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="min-w-0 flex-1 rounded-full border-2 border-black bg-transparent px-4 py-2.5 text-sm font-semibold placeholder:text-black/50 focus:bg-yellow-200/60 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className={`rounded-full border-2 border-black px-5 py-2.5 text-sm font-black transition-colors hover:bg-black hover:text-yellow-300 ${onYellowFocus}`}
                  >
                    Subscribe
                  </button>
                </form>
              )}

              <ul className="mt-6 space-y-2 text-sm font-semibold text-black/80">
                <li className="flex items-center gap-2">
                  <Mail aria-hidden="true" className="h-4 w-4" />
                  <a
                    href="mailto:zynvosocial@gmail.com"
                    className={`rounded hover:underline ${onYellowFocus}`}
                  >
                    zynvosocial@gmail.com
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin aria-hidden="true" className="h-4 w-4" />
                  Kolkata, India
                </li>
              </ul>
            </div>

            {/* ── Link columns ── */}
            <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
              <FooterLinkColumn title="Product" links={productLinks} />
              <FooterLinkColumn title="Resources" links={resourceLinks} />
              <div className="col-span-2 sm:col-span-1">
                <h3 className="text-xs font-black uppercase tracking-[0.2em]">
                  Connect
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {[
                    {
                      label: 'Twitter / X',
                      href: 'https://x.com/Zynvonow',
                      Icon: Twitter,
                      external: true,
                    },
                    {
                      label: 'Instagram',
                      href: 'https://www.instagram.com/zynvo.social/',
                      Icon: Instagram,
                      external: true,
                    },
                    {
                      label: 'LinkedIn',
                      href: 'https://www.linkedin.com/company/dsuper03',
                      Icon: Linkedin,
                      external: true,
                    },
                    {
                      label: 'Email',
                      href: 'mailto:zynvosocial@gmail.com',
                      Icon: Mail,
                      external: false,
                    },
                  ].map(({ label, href, Icon, external }) => (
                    <li key={label}>
                      <a
                        href={href}
                        {...(external
                          ? { target: '_blank', rel: 'noopener noreferrer' }
                          : {})}
                        title={label}
                        aria-label={label}
                        className={`grid h-10 w-10 place-items-center rounded-full border-2 border-black transition duration-200 hover:-translate-y-0.5 hover:bg-black hover:text-yellow-300 ${onYellowFocus}`}
                      >
                        <Icon aria-hidden="true" className="h-4 w-4" />
                      </a>
                    </li>
                  ))}
                  <li>
                    <a
                      data-app-download="footer_link"
                      href={PLAY_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Get it on Google Play"
                      aria-label="Get it on Google Play"
                      className={`grid h-10 w-10 place-items-center rounded-full border-2 border-black transition duration-200 hover:-translate-y-0.5 hover:bg-black hover:text-yellow-300 ${onYellowFocus}`}
                    >
                      <FaGooglePlay aria-hidden="true" className="h-4 w-4" />
                    </a>
                  </li>
                </ul>

                <a
                  data-app-download="footer_banner"
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`group mt-6 inline-flex items-center gap-3 rounded-2xl bg-black px-4 py-3 text-yellow-300 transition duration-200 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_rgba(0,0,0,0.25)] ${onYellowFocus}`}
                >
                  <FaGooglePlay aria-hidden="true" className="h-6 w-6" />
                  <span className="leading-tight">
                    <span className="block text-[10px] font-semibold uppercase tracking-widest text-white/70">
                      Get it on
                    </span>
                    <span className="block text-base font-black">
                      Google Play
                    </span>
                  </span>
                </a>

                <Link
                  href={APP_DOWNLOAD_PATH}
                  className={`group mt-4 inline-block rounded text-sm font-black hover:underline ${onYellowFocus}`}
                >
                  Get the App: Download Zynvo{' '}
                  <ArrowRight
                    aria-hidden="true"
                    className="inline h-4 w-4 transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* ── Giant wordmark with Open Peeps peeking over it ── */}
        <div
          className="group/wordmark relative mt-16 select-none pb-[5.5vw] sm:mt-20 2xl:pb-24"
          aria-hidden="true"
        >
          <div className="relative mx-auto max-w-[1600px] px-2">
            <Image
              src="/peeps/peep-sitting.svg"
              alt=""
              width={346}
              height={510}
              className="absolute bottom-[68%] left-[4%] z-20 w-[11vw] min-w-[54px] max-w-[170px] transition-transform duration-500 group-hover/wordmark:-translate-y-1 group-hover/wordmark:rotate-2 motion-reduce:transition-none"
            />
            <Image
              src="/peeps/peep-shrug.svg"
              alt=""
              width={240}
              height={324}
              className="absolute bottom-[62%] left-[30%] z-0 w-[13vw] min-w-[64px] max-w-[190px] transition-transform duration-500 group-hover/wordmark:-translate-y-3 motion-reduce:transition-none"
            />
            <div className="relative z-10 flex items-end">
              <p className="text-[27vw] font-black leading-[0.78] tracking-[-0.06em] text-black 2xl:text-[430px]">
                Zynvo
              </p>
              <div className="relative mb-[3vw] ml-[1.5vw] 2xl:mb-12">
                <Image
                  src="/peeps/peep-pointing.svg"
                  alt=""
                  width={240}
                  height={324}
                  className="absolute bottom-[55%] left-[22%] -z-10 w-[10vw] min-w-[44px] max-w-[160px] transition-transform duration-500 group-hover/wordmark:-translate-y-3 motion-reduce:transition-none"
                />
                <p className="relative -rotate-6 whitespace-nowrap rounded-xl border-2 border-black bg-yellow-300 px-[1.6vw] py-[0.8vw] text-[3.2vw] font-black leading-none shadow-[3px_3px_0_#000] transition-transform duration-300 group-hover/wordmark:-rotate-3 sm:shadow-[6px_6px_0_#000] motion-reduce:transition-none 2xl:text-5xl">
                  Just Zync it!
                </p>
              </div>
            </div>
          </div>
        </div>
        <p className="sr-only">Zynvo. Just Zync it!</p>

        {/* ── Bottom bar ── */}
        <div className="relative z-10 bg-black text-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-4 text-xs font-semibold sm:flex-row sm:items-center sm:justify-between">
            <p className="text-white/70">
              © {new Date().getFullYear()} Zynvosocial. All rights reserved.
            </p>
            <p className="inline-flex items-center gap-1.5 text-white/70">
              Made with
              <Heart
                aria-hidden="true"
                className="h-3.5 w-3.5 fill-yellow-300 text-yellow-300"
              />
              <span className="sr-only">love</span>
              for students everywhere
            </p>
            <ul className="flex gap-5">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`rounded text-white/70 transition-colors hover:text-yellow-300 ${onBlackFocus}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </>
  );
}
