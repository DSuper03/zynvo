'use client';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FaUniversity,
  FaUsers,
  FaSearch,
  FaCalendarAlt,
  FaRocket,
} from 'react-icons/fa';

import LandingHeader from '@/components/landingHeader';
import Image from 'next/image';
import { PLAY_STORE_URL, PLAY_STORE_PROMO, discoveryStoreUrl } from '@/lib/playstore';
import { Skiper39 } from '@/components/SkipperLanding';
import { cn } from '@/lib/utils';
import { CanvasText } from '@/components/ui/canvas-text';
import { ParallaxHeroImages } from '@/components/ui/parallax-hero-images';
import OpenRolesSection from '@/components/OpenRolesSection';
import {
  fetchDiscoverPostPreviews,
  type DiscoverPostPreview,
} from '@/app/discover/discoverImages';
import { CommunityFeed } from '@/components/CommunityFeed';
import TopClubs from '@/components/TopClubs';
import {
  Hero,
  Features,
  HowItWorks,
  Events,
  Footer,
} from '@/components/DynamicComponents';


export default function Home() {
  const heroRef = useRef(null);
  const [discoverPosts, setDiscoverPosts] =
    useState<DiscoverPostPreview[]>([]);
  // The old floating-element timer had no mounted container (.background-animation
  // is not in this page), so it only leaked timers. Removed.

  useEffect(() => {
    const loadDiscoverPosts = async () => {
      try {
        const posts = await fetchDiscoverPostPreviews(6);
        if (posts.length) {
          setDiscoverPosts(posts);
        }
      } catch {
        console.warn('Using fallback Discover posts for landing.');
      }
    };

    loadDiscoverPosts();
  }, []);

  return (
    <div className="bg-yellow-300 text-black relative">
      {/* Fixed Background Image */}

      <title>
        Zynvo — Campus Events, Club Management & Student Engagement
      </title>
      <meta
        name="description"
        content="Zynvo is the behavioral layer for campus life: students discover events and clubs, clubs manage and promote everything they run, and colleges get structured visibility into campus activity."
      />
      <meta
        name="keywords"
        content="campus events app, club management software, student engagement platform, college social network, campus community platform, college events discovery, student club management, campus social app India"
      />
      <meta
        name="robots"
        content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
      />
      <meta name="googlebot" content="index, follow" />
      <meta name="bingbot" content="index, follow" />
      <meta name="classification" content="Campus Engagement Platform" />
      <meta
        name="category"
        content="Education Technology, Campus Life, Student Engagement"
      />
      <meta
        name="topic"
        content="Campus Events, Club Management, Student Engagement"
      />
      <meta
        name="summary"
        content="Zynvo connects students, clubs, and colleges in one campus activity loop—discovery, operations, and visibility."
      />
      <meta
        name="abstract"
        content="A behavioral layer for campus life that helps students discover events and clubs, helps clubs operate and promote programmes, and gives colleges structured campus activity data."
      />
      <meta
        name="subject"
        content="Campus Events and Club Management Platform"
      />
      <meta name="copyright" content="Zynvo Team" />
      <meta name="language" content="EN" />
      <meta name="distribution" content="Global" />
      <meta name="rating" content="General" />
      <meta name="HandheldFriendly" content="True" />
      <meta name="MobileOptimized" content="320" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />

      {/* Schema.org structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Zynvo',
            description:
              'Behavioral layer for campus life: students discover events and clubs, clubs manage and promote programmes, colleges get structured visibility into campus activity.',
            url: 'https://www.zynvosocial.com',
            applicationCategory: 'SocialNetworkingApplication',
            operatingSystem: 'Web, iOS, Android',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'INR',
            },
            creator: {
              '@type': 'Organization',
              name: 'Zynvo',
              url: 'https://www.zynvosocial.com/founders',
            },
            keywords:
              'campus events app, club management software, student engagement platform, college social network',
            audience: {
              '@type': 'EducationalAudience',
              educationalRole: 'student',
            },
            featureList: [
              'Club discovery and joining',
              'Campus event discovery and RSVP',
              'Club management and announcements',
              'Student profiles (Zyncers)',
              'Campus news and announcements',
              'Leaderboard and gamified participation',
              'AI assistant for campus navigation',
              'Shared club resources',
              'Android app on Google Play',
            ],
            screenshot: 'https://www.zynvosocial.com/landing%20page.png',
          }),
        }}
      />

      {/* Additional structured data for organization */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Zynvo',
            alternateName: 'Zynvo Social',
            url: 'https://www.zynvosocial.com',
            logo: 'https://www.zynvosocial.com/zynvo-new-logo.png',
            description:
              'Zynvo is the behavioral layer for campus life—connecting students, clubs, and colleges in one activity loop.',
            foundingDate: '2026',
            founders: [
              {
                '@type': 'Person',
                name: 'Anirban Ghosh',
                jobTitle: 'CEO & Founder',
              },
              {
                '@type': 'Person',
                name: 'Mohak Chakraborty',
                jobTitle: 'COO',
              },
              {
                '@type': 'Person',
                name: 'Swarnendu Ghosh',
                jobTitle: 'CTO',
              },
            ],
            sameAs: [
              'https://x.com/Zynvonow',
              'https://www.linkedin.com/company/dsuper03',
              'https://www.instagram.com/zynvo.social',
            ],
            contactPoint: {
              '@type': 'ContactPoint',
              contactType: 'customer service',
              availableLanguage: 'English',
              url: 'https://www.zynvosocial.com/contact',
            },
          }),
        }}
      />

      {/* WebSite schema — enables sitelinks search box in Google */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Zynvo',
            url: 'https://www.zynvosocial.com',
            description:
              'Zynvo is a campus behavioral layer for college students in India — discover clubs, join events, and give colleges visibility into campus activity.',
            potentialAction: {
              '@type': 'SearchAction',
              target: {
                '@type': 'EntryPoint',
                urlTemplate:
                  'https://www.zynvosocial.com/discover?q={search_term_string}',
              },
              'query-input': 'required name=search_term_string',
            },
          }),
        }}
      />

      {/* FAQPage schema — surfaces answers directly in AI and search results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'What is Zynvo?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Zynvo is a behavioral layer for campus life: students discover events and clubs, clubs run and promote everything they do, and colleges get structured visibility into campus activity. Think of it as LinkedIn for the journey before LinkedIn.',
                },
              },
              {
                '@type': 'Question',
                name: 'Is Zynvo free for students?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Zynvo is completely free for students. There are no subscription fees or hidden charges.',
                },
              },
              {
                '@type': 'Question',
                name: 'How do I find clubs to join in college?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'On Zynvo, browse college-scoped clubs by interest, open a club profile, and join or follow so you get events and announcements in one place. Start at zynvosocial.com/discover.',
                },
              },
              {
                '@type': 'Question',
                name: 'What makes Zynvo different from WhatsApp groups?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'WhatsApp is chat; Zynvo is discovery and structure. Use WhatsApp to talk—use Zynvo to find what is happening, RSVP, and follow clubs without mute-and-miss chaos.',
                },
              },
              {
                '@type': 'Question',
                name: 'Can club organisers post events and manage members on Zynvo?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. Club admins have tools to post events, send announcements, and manage their member list directly from Zynvo.',
                },
              },
              {
                '@type': 'Question',
                name: 'What is a student engagement platform for colleges?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'A student engagement platform helps colleges see and support campus activity—clubs, events, and participation—beyond classroom attendance. Zynvo provides that visibility layer.',
                },
              },
              {
                '@type': 'Question',
                name: 'Does Zynvo have a mobile app?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes. The Zynvo Android app is live on Google Play — download it at play.google.com/store/apps/details?id=com.zynvosocial.app, or visit zynvosocial.com/application for the Play Store link and direct APK.',
                },
              },
              {
                '@type': 'Question',
                name: 'Who founded Zynvo?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Zynvo was founded in 2026 by Anirban Ghosh (CEO), Mohak Chakraborty (COO), and Swarnendu Ghosh (CTO). Learn more at zynvosocial.com/founders.',
                },
              },
            ],
          }),
        }}
      />

      <link rel="canonical" href="https://www.zynvosocial.com" />

      {/* LLMs.txt link — helps AI crawlers find the machine-readable product brief */}
      <link rel="llms" type="text/plain" href="/llms.txt" />

      {/* Content Container */}
      <div className="content-overlay relative min-h-screen">
        {/* Navigation */}
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-black focus:p-4 focus:text-white">Skip to main content</a>
        <LandingHeader />

        <main id="main-content" tabIndex={-1}>
        <Skiper39 />
        <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-yellow-300 text-black">
          <ParallaxHeroImages posts={discoverPosts} />
          <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 text-center">
            <p className="rounded-full border-2 border-black bg-yellow-200 px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wide text-black shadow-[4px_4px_0_rgba(0,0,0,0.95)]">
              Discover feed
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-black md:text-6xl">
              Campus moments, everywhere.
            </h1>
            <p className="max-w-md text-base font-semibold text-black/80 md:text-lg">
              Live club and community moments from ZynvoSocial Discover, animated in real time.
            </p>
          </div>
        </section>
        <section aria-labelledby="home-guides-title" className="bg-yellow-200 px-5 py-12 text-zinc-950"><div className="mx-auto max-w-6xl"><p className="text-xs font-bold uppercase tracking-widest">The campus toolkit</p><h2 id="home-guides-title" className="mt-3 text-3xl font-semibold">Good plans make better campus days.</h2><p className="mt-4 max-w-2xl text-sm leading-7">Original guides with practical decisions, checklists, and templates for students and club organizers.</p><div className="mt-6 grid gap-4 sm:grid-cols-3">{[['Plan a college event','A brief, runbook, and clear public information.','planning-a-college-event'],['Choose a club','Questions to ask before committing your time.','choosing-a-college-club'],['Run check-in','Prepare volunteers and record actual attendance.','event-check-in-runbook']].map(([title,summary,slug])=><a key={slug} href={'/guides/'+slug} className="rounded-2xl border border-black/15 bg-white/70 p-5 hover:bg-white"><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-zinc-600">{summary}</p><span className="mt-4 inline-block text-xs font-semibold underline">Read the guide</span></a>)}</div><a className="mt-6 inline-block text-sm font-semibold underline underline-offset-4" href="/guides">All campus guides</a></div></section>
        <TopClubs />
        <Hero />
        <section className="mx-auto my-8 max-w-5xl px-6" aria-labelledby="home-campus-discovery">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-yellow-400/30 bg-neutral-950 p-6 text-white">
            <div>
              <h2 id="home-campus-discovery" className="text-xl font-bold">Who on campus shares your interests?</h2>
              <p className="mt-1 text-sm text-gray-300">Find a hackathon teammate, talk anime, or meet someone to build with.</p>
            </div>
            <a data-app-download="home" href={discoveryStoreUrl('home')} className="rounded-full bg-yellow-400 px-4 py-2 text-sm font-semibold text-black hover:bg-yellow-300">
              Get Zynvo on Google Play
            </a>
          </div>
        </section>
        {/*
        <ZynvoDashboard /> */}
        <Features discoverPosts={discoverPosts} />

        {discoverPosts.length > 0 && (
          <section className="bg-yellow-300/60 py-10">
            <CommunityFeed posts={discoverPosts} />
          </section>
        )}

        {/* Event Highlights Section */}
        <Events />
        <OpenRolesSection />
        {/* CTA Section */}
        <section className="flex min-h-80 flex-col items-center justify-center gap-8 bg-yellow-300 p-8 text-black">
          <h2
            className={cn(
              'group relative mx-auto mt-4 max-w-2xl text-left text-4xl font-bold leading-tight tracking-tight text-balance text-neutral-900 sm:text-5xl md:text-6xl xl:text-7xl',
            )}
          >
            Explore campus at{' '}
            <CanvasText
              text="Lightning Speed"
              backgroundClassName="bg-black"
              colors={[
                'rgba(250, 204, 21, 1)',
                'rgba(250, 204, 21, 0.9)',
                'rgba(250, 204, 21, 0.8)',
                'rgba(250, 204, 21, 0.7)',
                'rgba(250, 204, 21, 0.6)',
                'rgba(250, 204, 21, 0.5)',
                'rgba(250, 204, 21, 0.4)',
                'rgba(250, 204, 21, 0.3)',
                'rgba(250, 204, 21, 0.2)',
                'rgba(250, 204, 21, 0.1)',
              ]}
              lineGap={4}
              animationDuration={20}
            />
          </h2>

          {/* Play Store promo */}
          <a
            data-app-download="home_banner"
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Get Zynvo on Google Play"
            className="group/promo relative mx-auto block w-full max-w-2xl overflow-hidden rounded-3xl border-2 border-black shadow-[0_16px_40px_rgba(0,0,0,0.25)] transition hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(0,0,0,0.35)]"
          >
            <Image
              src={PLAY_STORE_PROMO.landscape}
              alt="Zynvo is available on Google Play — download the app"
              width={1200}
              height={630}
              className="h-auto w-full"
              sizes="(max-width: 768px) 100vw, 672px"
            />
          </a>
        </section>

        </main>
        {/* Footer */}
        <Footer discoverPosts={discoverPosts} />
      </div>
    </div>
  );
}
