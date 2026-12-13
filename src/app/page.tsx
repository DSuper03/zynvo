'use client';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  FaUniversity,
  FaUsers,
  FaSearch,
  FaCalendarAlt,
  FaRocket,
  FaGooglePlay,
} from 'react-icons/fa';

import LandingHeader from '@/components/landingHeader';
import { Users } from 'lucide-react';
import { discoveryStoreUrl } from '@/lib/playstore';
import { Skiper39 } from '@/components/SkipperLanding';
import { ParallaxHeroImages } from '@/components/ui/parallax-hero-images';
import OpenRolesSection from '@/components/OpenRolesSection';
import CampusToolkit from '@/components/landing/CampusToolkit';
import Reveal from '@/components/landing/Reveal';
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
        <TopClubs />
        <Hero />
        <section className="bg-yellow-300 px-5 py-10" aria-labelledby="home-campus-discovery">
          <Reveal className="mx-auto max-w-5xl">
            <div className="group flex flex-col gap-5 rounded-3xl border-2 border-black bg-black p-6 text-white shadow-[8px_8px_0_rgba(0,0,0,0.25)] transition-transform duration-300 hover:-translate-y-1 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-yellow-300 text-black transition-transform duration-300 group-hover:-rotate-6">
                  <Users aria-hidden="true" className="h-6 w-6" />
                </span>
                <div>
                  <h2 id="home-campus-discovery" className="text-xl font-black sm:text-2xl">Who on campus shares your interests?</h2>
                  <p className="mt-1 text-sm text-white/70">Find a hackathon teammate, talk anime, or meet someone to build with.</p>
                </div>
              </div>
              <a data-app-download="home" href={discoveryStoreUrl('home')} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-yellow-300 px-5 py-3 text-sm font-bold text-black transition hover:-translate-y-0.5 hover:bg-yellow-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black">
                <FaGooglePlay aria-hidden="true" className="h-4 w-4" />
                Get Zynvo on Google Play
              </a>
            </div>
          </Reveal>
        </section>
        {/*
        <ZynvoDashboard /> */}
        <Features discoverPosts={discoverPosts} />

        {discoverPosts.length > 0 && (
          <section className="bg-yellow-300 py-10">
            <CommunityFeed posts={discoverPosts} />
          </section>
        )}

        {/* Event Highlights Section */}
        <Events />
        <CampusToolkit />
        <OpenRolesSection />
        </main>
        {/* Footer */}
        <Footer discoverPosts={discoverPosts} />
      </div>
    </div>
  );
}
