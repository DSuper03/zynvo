import type { Metadata } from 'next';
import ContactSection from '@/components/ContactSection';

export const metadata: Metadata = {
  title: 'Contact Us - Zynvo',
  alternates: { canonical: 'https://www.zynvosocial.com/contact' },
  description:
    "Get in touch with the Zynvo team. We're here to help with questions, feedback, and campus partnerships.",
  openGraph: {
    title: 'Contact Zynvo',
    description: 'Questions, feedback, and campus partnerships.',
    url: 'https://www.zynvosocial.com/contact',
    images: [
      {
        url: '/titlecard.png',
        width: 1200,
        height: 630,
        alt: 'Contact Zynvo',
      },
    ],
  },
};

const contactSchema = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: 'Contact Zynvo',
  url: 'https://www.zynvosocial.com/contact',
  mainEntity: {
    '@type': 'Organization',
    name: 'Zynvo',
    email: 'zynvosocial@gmail.com',
    url: 'https://www.zynvosocial.com',
  },
};

export default function ContactPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactSchema).replace(/</g, '\\u003c'),
        }}
      />
      <ContactSection />
    </>
  );
}
