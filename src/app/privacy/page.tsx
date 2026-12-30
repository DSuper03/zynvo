import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/seo/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Privacy Policy — Zynvo',
  description:
    'How Zynvo collects, uses, shares, and protects your information across the website, mobile apps, and backend services. Covers account data, analytics, push notifications, and your privacy rights.',
  alternates: { canonical: 'https://www.zynvosocial.com/privacy' },
  openGraph: {
    type: 'article',
    url: 'https://www.zynvosocial.com/privacy',
    title: 'Privacy Policy — Zynvo',
    description:
      'How Zynvo collects, uses, shares, and protects your information, and the rights you have over your data.',
    siteName: 'Zynvo',
    images: [
      {
        url: '/titlecard.png',
        width: 1200,
        height: 630,
        alt: 'Zynvo privacy policy',
      },
    ],
  },
  robots: { index: true, follow: true },
};

const PRIVACY_EMAIL = 'zynvosocial@zynvosocial.com';
const SUPPORT_EMAIL = 'zynvosocial@gmail.com';
const APP_URL = 'https://app.zynvosocial.com';
const LAST_UPDATED = 'December 30, 2026';
const EFFECTIVE = 'December 30, 2026';

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#0F0F0F] text-gray-200">
      <div className="mx-auto max-w-4xl px-5 py-16 sm:px-6 sm:py-20">
        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Privacy policy', path: '/privacy' },
          ]}
        />
        <div className="mb-10">
          <p className="text-sm font-medium uppercase tracking-widest text-yellow-400">
            Legal
          </p>
          <h1 className="mt-3 text-4xl font-bold text-white sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-gray-400">
            Effective Date: {EFFECTIVE} &middot; Last Updated: {LAST_UPDATED}
          </p>
        </div>

        <Section title="1. Introduction">
          <p>
            Welcome to <strong className="text-white">Zynvo</strong> (
            <a className="text-yellow-400 underline-offset-2 hover:underline" href={APP_URL}>
              zynvosocial.com
            </a>
            ). We operate a social platform that helps college students discover
            clubs, events, and people across campuses, and helps clubs and
            colleges run those experiences end-to-end.
          </p>
          <p>
            This Privacy Policy explains what personal information we collect,
            why we collect it, who we share it with, and the rights and choices
            you have. It applies to our website, our mobile applications, and
            any other service that links to this page.
          </p>
          <p>
            By creating an account or using Zynvo, you agree to this Policy.
            If you do not agree, please do not use the service.
          </p>
        </Section>

        <Section title="2. What Data We Collect">
          <p>
            We collect information you give us directly, information we get
            from your use of the service, and a small amount of information
            from third-party login providers.
          </p>

          <Subhead>2.1 Account &amp; identity</Subhead>
          <ul className="ml-5 list-disc space-y-1.5">
            <li>Name and display name</li>
            <li>Email address (verified via Clerk)</li>
            <li>Profile photo</li>
            <li>College / institution</li>
            <li>Course, academic year, and club memberships</li>
            <li>Bio, interest tags, and other optional profile fields you fill in</li>
            <li>Phone number, if you choose to add one</li>
            <li>
              Social handles you choose to link (Instagram, LinkedIn, X / Twitter)
            </li>
          </ul>

          <Subhead>2.2 Content you create</Subhead>
          <ul className="ml-5 list-disc space-y-1.5">
            <li>Posts, comments, replies, and announcements</li>
            <li>Event RSVPs, waitlist entries, and team registrations</li>
            <li>Answers you submit to organizers&apos; registration questions</li>
            <li>Uploaded images and payment screenshots</li>
          </ul>

          <Subhead>2.3 Authentication &amp; device data</Subhead>
          <ul className="ml-5 list-disc space-y-1.5">
            <li>
              Authentication data managed by <strong>Clerk</strong> (sessions,
              sign-in method, hashed credentials). Zynvo never sees your raw
              password.
            </li>
            <li>
              Push notification tokens from{' '}
              <strong>Firebase Cloud Messaging (FCM)</strong>, stored with your
              device platform (for example iOS, Android, or web), so we can
              deliver event reminders, announcements, and account alerts. These
              tokens are used only to deliver notifications.
            </li>
            <li>Device type, operating system, app version, locale, and time zone</li>
          </ul>

          <Subhead>2.4 Analytics &amp; usage data</Subhead>
          <ul className="ml-5 list-disc space-y-1.5">
            <li>
              Product analytics via <strong>PostHog</strong> (events, page
              views, feature usage, performance metrics). We use this to
              improve Zynvo and to debug problems. We do not sell this data.
            </li>
            <li>
              Website traffic measurement via <strong>Google Analytics</strong>
            </li>
            <li>
              Error reporting via <strong>Sentry</strong> for the website
            </li>
            <li>
              PostHog may also record how website pages are used (session
              recordings, with what you type hidden), and analytics tools may
              infer your city from your IP address
            </li>
            <li>
              In-product engagement recorded to operate the service: posts you
              upvote or downvote, waves you send or receive, offers you view,
              save, or click, and whether you have read a notification
            </li>
            <li>Server logs (IP address, request timestamps, user agent)</li>
          </ul>

          <Subhead>2.5 Payment data</Subhead>
          <p>
            For paid events we only store payment proof screenshots you upload,
            which are shared with the event organizer to confirm your
            registration. We do not collect, store, or process debit/credit card
            numbers, UPI PINs, net-banking credentials, or any other payment
            instrument directly. Payments are made to event organizers outside
            Zynvo.
          </p>

          <Subhead>2.6 Location</Subhead>
          <p>
            The mobile app asks for your location only when you use{' '}
            <strong>Near me</strong>. Your device uses it to open a Google Maps
            search for places around you, rounded to roughly 100 metres. Zynvo
            does not receive or store that location. You can decline and still
            use the rest of the app. Our club and campus maps are built from
            details supplied by clubs and organizers.
          </p>

          <Subhead>2.7 College ID verification</Subhead>
          <p>
            Choosing your college for the first time needs no document. To
            change it later, we ask for a photo of your student ID card.
          </p>
          <p>
            We use the photo only to check that it is a student ID, that the
            college and your name match, and that the card has not expired. The
            check is automatic, using AI on Cloudflare.{' '}
            <strong className="text-white">
              We do not save the photo or the details read from it
            </strong>
            , and Cloudflare states that it does not keep them or use them to
            train AI models.
          </p>
          <p>
            We record that an attempt was made: your account, the college you
            asked for, the result and the time. We use this to limit repeated
            attempts and prevent misuse.
          </p>
          <p>
            Please do not upload Aadhaar or any other government ID. If you
            think a check was wrong, email {PRIVACY_EMAIL}.
          </p>
        </Section>

        <Section title="3. Why We Collect It (How We Use Your Data)">
          <ul className="ml-5 list-disc space-y-1.5">
            <li>To create and authenticate your account</li>
            <li>To show your profile and content to other users</li>
            <li>To let you RSVP to events, join teams, and follow clubs</li>
            <li>To deliver push notifications you have opted into</li>
            <li>
              To detect abuse, spam, and security incidents, and to enforce our
              Terms
            </li>
            <li>
              To screen posts, comments and reports for harmful content using
              automated AI checks, with flagged items reviewed by our team
            </li>
            <li>To verify your student ID when you change your college</li>
            <li>
              To understand how Zynvo is used and to improve features and
              performance
            </li>
            <li>
              To respond to support requests and legal / regulatory inquiries
            </li>
          </ul>
        </Section>

        <Section title="4. Who We Share Your Data With">
          <p>
            <strong className="text-white">We do not sell your personal data.</strong>{' '}
            Period. We also do not rent, trade, or share it for advertising
            purposes.
          </p>
          <p>
            We share the minimum data necessary with the following service
            providers, all bound by confidentiality and data-processing
            agreements:
          </p>

          <div className="overflow-hidden rounded-lg border border-gray-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-900/70 text-gray-300">
                <tr>
                  <th className="px-4 py-3 font-semibold">Provider</th>
                  <th className="px-4 py-3 font-semibold">Purpose</th>
                  <th className="px-4 py-3 font-semibold">Data shared</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                <Row
                  name="Clerk"
                  purpose="Authentication &amp; account management"
                  data="Name, email, OAuth profile, session info"
                />
                <Row
                  name="Cloudflare"
                  purpose="Website and API hosting, security checks, database backups, and automated AI checks"
                  data="Account and content data processed by the service, requests and IP address, and the ID card photo during a check"
                />
                <Row
                  name="Neon"
                  purpose="Database hosting"
                  data="All account and content data at rest"
                />
                <Row
                  name="ImageKit"
                  purpose="Image storage &amp; delivery"
                  data="Uploaded media files"
                />
                <Row
                  name="ZeptoMail (Zoho)"
                  purpose="Email (account, event and support messages)"
                  data="Name, email address, message content"
                />
                <Row
                  name="PostHog"
                  purpose="Product analytics"
                  data="Anonymous &amp; authenticated event data, IP, user agent"
                />
                <Row
                  name="Google Analytics"
                  purpose="Website traffic measurement"
                  data="Page views, device and browser details, IP"
                />
                <Row
                  name="Sentry"
                  purpose="Error &amp; performance monitoring"
                  data="Error details, performance metrics"
                />
                <Row
                  name="Firebase Cloud Messaging (Google)"
                  purpose="Push notification delivery"
                  data="Device push tokens, notification content"
                />
                <Row
                  name="Telegram"
                  purpose="Internal alerts to our team"
                  data="Short excerpts of reported or flagged content, account identifiers, error details"
                />
                <Row
                  name="Google Maps and OpenFreeMap"
                  purpose="Maps and nearby places"
                  data="IP address, and approximate location when you use Near me"
                />
                <Row
                  name="Event organizers (your RSVPs)"
                  purpose="Operate the events you register for"
                  data="Your name, email, college, RSVP form answers, payment proof"
                />
                <Row
                  name="Club administrators"
                  purpose="Manage membership of clubs you join"
                  data="Your name, email, college, and profile details"
                />
              </tbody>
            </table>
          </div>

          <p>
            We may also disclose information when required by law, valid legal
            process, or to protect the safety, rights, or property of Zynvo,
            our users, or the public.
          </p>
        </Section>

        <Section title="5. Cookies &amp; Local Storage">
          <p>
            Zynvo uses cookies and similar local storage for authentication
            (Clerk session), analytics (PostHog and Google Analytics), and to remember your
            preferences (theme, locale, last seen). You can disable
            non-essential cookies in your browser, but the service may not
            work correctly without them.
          </p>
        </Section>

        <Section title="6. Your Rights &amp; Controls">
          <p>You can always do the following:</p>
          <ul className="ml-5 list-disc space-y-1.5">
            <li>
              <strong className="text-white">Edit your profile</strong> from
              the in-app profile editor at any time.
            </li>
            <li>
              <strong className="text-white">Delete your account</strong> and
              all associated data via the in-app settings, or by visiting{' '}
              <a
                className="text-yellow-400 underline-offset-2 hover:underline"
                href="/delete-account"
              >
                zynvosocial.com/delete-account
              </a>
              . See Section 7 below.
            </li>
            <li>
              <strong className="text-white">Export your data</strong> &mdash;
              email{' '}
              <a
                className="text-yellow-400 underline-offset-2 hover:underline"
                href={`mailto:${PRIVACY_EMAIL}`}
              >
                {PRIVACY_EMAIL}
              </a>{' '}
              and we will provide a copy within 30 days.
            </li>
            <li>
              <strong className="text-white">Turn off push notifications</strong>{' '}
              at any time from your device or browser settings, which stops us
              from sending to that device.
            </li>
            <li>
              <strong className="text-white">Opt out of analytics</strong> by
              using the &ldquo;Do Not Track&rdquo; browser signal or by emailing
              us to be excluded.
            </li>
            <li>
              <strong className="text-white">Withdraw consent</strong> for
              optional processing at any time without affecting the lawfulness
              of processing carried out before withdrawal.
            </li>
          </ul>
        </Section>

        <Section title="7. Account Deletion">
          <p>
            You can request deletion of your Zynvo account and associated data
            in either of these ways:
          </p>
          <ul className="ml-5 list-disc space-y-1.5">
            <li>
              In the app: <em>Settings &rarr; Account &rarr; Delete account</em>.
            </li>
            <li>
              On the web: visit{' '}
              <a
                className="text-yellow-400 underline-offset-2 hover:underline"
                href="/delete-account"
              >
                zynvosocial.com/delete-account
              </a>
              . You can sign in with Clerk for a one-click request, or use the
              email-verification fallback if you can&apos;t sign in.
            </li>
          </ul>
          <p>
            When deletion is confirmed, we delete your profile, posts, RSVPs and
            waitlist entries, teams, registration answers, comments, uploaded
            media, notifications, sessions, and push tokens within{' '}
            <strong className="text-white">30 days</strong>. Your linked Clerk
            authentication record is deleted at the same time. We may retain
            limited information for legitimate reasons (see Section 8).
          </p>
        </Section>

        <Section title="8. Data Retention">
          <p>
            We keep personal data only as long as needed for the purposes
            described in this Policy, and then delete or anonymize it.
            Specific retention rules:
          </p>
          <ul className="ml-5 list-disc space-y-1.5">
            <li>
              <strong className="text-white">Account data:</strong> deleted
              within 30 days of a confirmed deletion request.
            </li>
            <li>
              <strong className="text-white">Posts &amp; RSVPs:</strong> deleted
              with your account; cached copies may persist in backups for up to
              90 days before being overwritten.
            </li>
            <li>
              <strong className="text-white">Payment proof &amp; financial
              records:</strong> retained for up to 8 years where required by
              tax / accounting law.
            </li>
            <li>
              <strong className="text-white">Abuse &amp; legal-hold
              records:</strong> retained for up to 2 years after account
              closure when there has been a Terms violation, fraud, or an
              active legal dispute.
            </li>
            <li>
              <strong className="text-white">College ID checks:</strong> the
              photo is not saved. The record of each attempt is kept until you
              delete your account.
            </li>
            <li>
              <strong className="text-white">Aggregated analytics:</strong>{' '}
              retained indefinitely in a form that can no longer identify you.
            </li>
          </ul>
          <p>
            Records held independently by an event organizer or club you
            interacted with are governed by that organizer&apos;s own retention
            practices.
          </p>
        </Section>

        <Section title="9. Data Security">
          <p>
            We protect your data with industry-standard controls: HTTPS/TLS in
            transit, encryption at rest on our cloud database, hashed
            credentials (managed by Clerk), role-based access for staff, and
            ongoing monitoring via Sentry. No system is 100% secure, but we
            work continuously to reduce risk.
          </p>
        </Section>

        <Section title="10. International Transfers">
          <p>
            Zynvo is operated from India. Our database is hosted by Neon in
            Singapore, and Cloudflare serves our website and API from its
            global network. By using Zynvo, you understand your data may be
            transferred to and processed in countries other than your own. We
            rely on standard contractual clauses with our processors for such
            transfers.
          </p>
        </Section>

        <Section title="11. Children's Privacy">
          <p>
            Zynvo is intended for users who are at least 13 years old. We do
            not knowingly collect personal information from children under 13.
            If you believe a child under 13 has created an account, contact us
            at {PRIVACY_EMAIL} and we will delete it. See our{' '}
            <Link
              className="text-yellow-400 underline-offset-2 hover:underline"
              href="/child-safety"
            >
              Child Safety Standards
            </Link>{' '}
            page for our full policy on protecting minors, including how to
            report a concern.
          </p>
        </Section>

        <Section title="12. Changes to this Policy">
          <p>
            We may update this Privacy Policy from time to time. When we do,
            we will revise the &ldquo;Last Updated&rdquo; date at the top.
            For material changes, we will notify you via the app or by email
            before the change takes effect.
          </p>
        </Section>

        <Section title="13. Contact Us">
          <p>
            For any privacy question, request, or complaint, contact our
            privacy team:
          </p>
          <div className="rounded-lg border border-gray-800 bg-gray-900/40 p-5">
            <p>
              <strong className="text-white">Privacy email:</strong>{' '}
              <a
                className="text-yellow-400 underline-offset-2 hover:underline"
                href={`mailto:${PRIVACY_EMAIL}`}
              >
                {PRIVACY_EMAIL}
              </a>
            </p>
            <p className="mt-2">
              <strong className="text-white">General support:</strong>{' '}
              <a
                className="text-yellow-400 underline-offset-2 hover:underline"
                href={`mailto:${SUPPORT_EMAIL}`}
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
            <p className="mt-2">
              <strong className="text-white">Website:</strong>{' '}
              <a
                className="text-yellow-400 underline-offset-2 hover:underline"
                href={APP_URL}
              >
                {APP_URL}
              </a>
            </p>
            <p className="mt-2">
              <strong className="text-white">Delete account:</strong>{' '}
              <a
                className="text-yellow-400 underline-offset-2 hover:underline"
                href="/delete-account"
              >
                zynvosocial.com/delete-account
              </a>
            </p>
          </div>
        </Section>

        <p className="mt-12 text-xs text-gray-500">
          This page is also available in plain text at{' '}
          <Link
            className="text-yellow-400 underline-offset-2 hover:underline"
            href="/_markdown/privacy"
          >
            /_markdown/privacy
          </Link>{' '}
          for screen readers and agentic tools. See also our{' '}
          <Link
            className="text-yellow-400 underline-offset-2 hover:underline"
            href="/child-safety"
          >
            Child Safety Standards
          </Link>
          .
        </p>
      </div>
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-12 border-t border-gray-800 pt-10">
      <h2 className="text-2xl font-semibold text-white sm:text-3xl">{title}</h2>
      <div className="mt-4 space-y-4 text-[15px] leading-7 text-gray-300">
        {children}
      </div>
    </section>
  );
}

function Subhead({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-4 text-lg font-semibold text-white">{children}</h3>
  );
}

function Row({
  name,
  purpose,
  data,
}: {
  name: string;
  purpose: string;
  data: string;
}) {
  return (
    <tr>
      <td className="px-4 py-3 font-medium text-white">{name}</td>
      <td className="px-4 py-3">{purpose}</td>
      <td className="px-4 py-3">{data}</td>
    </tr>
  );
}