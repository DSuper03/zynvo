import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { Toaster } from '@/components/ui/sonner';
import MutationProgress from '@/components/MutationProgress';
import { WarmupProvider } from '@/components/WarmupProvider';
import ErrorBoundary from '@/components/ErrorBoundary';
import PerformanceMonitor from '@/components/PerformanceMonitor';
import { QueryProvider } from '@/providers/QueryProvider';
import { ClerkKeyDebug } from '@/components/ClerkKeyDebug';
import ClientTelemetryBootstrap from '@/components/ClientTelemetryBootstrap';
import PostHogIdentifyBootstrap from '@/components/PostHogIdentifyBootstrap';
import WebMcpBootstrap from '@/components/WebMcpBootstrap';
import { ClerkProvider } from '@clerk/nextjs';
import { SESSION_RESTORE_SCRIPT } from '@/lib/sessionRestore';
import { organizationJsonLd } from '@/lib/seo/structuredData';

const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
  weight: '100 900',
});
const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
  weight: '100 900',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.zynvosocial.com'),
  title:
    'Zynvo — Campus Events, Club Management & Student Engagement',
  description:
    'Zynvo is the behavioral layer for campus life: students discover events and clubs, clubs manage and promote everything they run, and colleges get structured visibility into campus activity. LinkedIn for the journey before LinkedIn.',
  keywords: [
    'campus events app',
    'club management software',
    'student engagement platform',
    'college social network',
    'campus community platform',
    'college events discovery',
    'student club management',
    'campus social app India',
    'college societies network',
    'campus activity platform',
  ].join(', '),
  authors: [{ name: 'Zynvo Team' }],
  creator: 'Zynvo',
  publisher: 'Zynvo',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://www.zynvosocial.com',
    siteName: 'Zynvo',
    title: 'Zynvo — Behavioral Layer for Campus Life',
    description:
      'Students discover. Clubs operate. Colleges measure. One campus loop for events, societies, and involvement before LinkedIn.',
    images: [
      {
        url: '/titlecard.png',
        width: 1200,
        height: 630,
        alt: 'Zynvo — Campus events, clubs, and student engagement',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@zynvo',
    creator: '@zynvo',
    title: 'Zynvo — Campus Events, Clubs & Engagement',
    description:
      'The campus behavioral layer: discover events, run clubs, and give colleges visibility into student life.',
    images: ['/landing page.png'],
  },
  category: 'Education Technology',
  classification: 'Campus Engagement Platform',

  icons: {
    icon: [
      {
        url: '/icons/icon-32x32.png',
        type: 'image/png',
        sizes: '32x32',
      },
      {
        url: '/icons/icon-192x192.png',
        type: 'image/png',
        sizes: '192x192',
      },
    ],
    shortcut: [
      {
        url: '/zynvo-new-logo.png',
        type: 'image/png',
      },
    ],
    apple: [
      {
        url: '/icons/icon-180x180.png',
        type: 'image/png',
        sizes: '180x180',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  
  return (
    <ClerkProvider
      publishableKey={publishableKey}
      signInFallbackRedirectUrl="/auth/sso-callback"
      signUpFallbackRedirectUrl="/auth/sso-callback"
      appearance={{
        elements: {
          rootBox: "mx-auto",
        },
      }}
    >
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Restore the login session before hydration (see lib/sessionRestore). */}
        <script dangerouslySetInnerHTML={{ __html: SESSION_RESTORE_SCRIPT }} />
        <meta name="google-adsense-account" content="ca-pub-6745473381903668" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-black`}
      >
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-0E7B1VF3JX"
          strategy="afterInteractive"
        />
        <Script id="ga" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-0E7B1VF3JX');
          `}
        </Script>
        <Script id="retire-service-worker" strategy="afterInteractive">
          {`
            if ('serviceWorker' in navigator) {
              (async () => {
                const registrations = await navigator.serviceWorker.getRegistrations();
                const retired = registrations.filter((registration) => {
                  const worker = registration.active || registration.waiting || registration.installing;
                  return worker && new URL(worker.scriptURL).pathname === '/sw.js';
                });
                if (!retired.length) return;
                await Promise.all(retired.map((registration) => registration.unregister()));
                if ('caches' in window) {
                  const names = await caches.keys();
                  await Promise.all(names.map((name) => caches.delete(name)));
                }
              })().catch(() => {});
            }
          `}
        </Script>
        <ClerkKeyDebug />
        <ClientTelemetryBootstrap />
        <PostHogIdentifyBootstrap />
        <WebMcpBootstrap />
        <ErrorBoundary>
          <QueryProvider>
            <WarmupProvider>
              {children}
            </WarmupProvider>
          </QueryProvider>
          <Analytics />
          <SpeedInsights />
          <PerformanceMonitor />
          <Toaster />
          <MutationProgress />
        </ErrorBoundary>
      </body>
    </html>
    </ClerkProvider>
  );
}
