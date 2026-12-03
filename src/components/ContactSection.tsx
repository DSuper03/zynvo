'use client';

import { track } from '@/lib/analytics';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Icons } from './Icons';
import { BackgroundElements } from './TeamSection';
import LandingHeader from './landingHeader';
import axios from 'axios';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { FaInstagramSquare, FaGooglePlay } from 'react-icons/fa';
import { PLAY_STORE_URL, PLAY_STORE_PROMO } from '@/lib/playstore';
import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/seo/Breadcrumbs';

const ContactSection = () => {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<
    'idle' | 'success' | 'error'
  >('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const submit = await axios.post<{ msg: string }>(
        `/api/v1/contact/contact`,
        formState
      );
      if (submit.status == 200) {
        track('contact_form_submitted', {
          subject: formState.subject,
        });
        setSubmitStatus('success');
        setFormState({ name: '', email: '', subject: '', message: '' });
        toast(submit.data.msg);
      }
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormState((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className="min-h-screen  pt-24">
      <LandingHeader />
      <BackgroundElements />
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Contact', path: '/contact' },
          ]}
        />
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Get in Touch
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Have questions or feedback? We'd love to hear from you. Send us a
            message and we'll respond as soon as possible.
          </p>
        </motion.div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="space-y-8"
          >
            <div className="bg-black/50 backdrop-blur-sm p-8 rounded-2xl border border-yellow-500/20">
              <h2 className="text-2xl font-semibold text-white mb-6">
                Contact Information
              </h2>

              <div className="space-y-6">
                <div className="flex items-center space-x-4 text-gray-300">
                  <Icons.Email />
                  <span>zynvosocial@gmail.com</span>
                </div>
                <div className="flex items-center space-x-4 text-gray-300">
                  <Icons.Discord />
                  <span>Join our Discord community</span>
                </div>
                <div className="flex items-center space-x-4 text-gray-300">
                  <Icons.Twitter />
                  <span>@zynvonow</span>
                </div>
                <div className="flex items-center space-x-4 text-gray-300">
                  <FaInstagramSquare />
                  <span>Follow us on Instagram</span>
                </div>
                <a
                  data-app-download="contact_banner"
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-4 text-gray-300 transition-colors hover:text-yellow-400"
                >
                  <FaGooglePlay />
                  <span>Get the Zynvo app on Google Play</span>
                </a>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-semibold text-white mb-4">
                  Office Hours
                </h3>
                <p className="text-gray-300">We are always open to help you.</p>
              </div>

              <a
                data-app-download="contact_button"
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Get Zynvo on Google Play"
                className="mt-8 block overflow-hidden rounded-2xl border border-yellow-500/30 transition hover:-translate-y-1 hover:border-yellow-400/60"
              >
                <Image
                  src={PLAY_STORE_PROMO.wide}
                  alt="Zynvo is available on Google Play — download the app"
                  width={720}
                  height={260}
                  className="h-auto w-full"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <form
              onSubmit={handleSubmit}
              className="bg-black/50 backdrop-blur-sm p-8 rounded-2xl border border-yellow-500/20 space-y-6"
            >
              <div>
                <label htmlFor="name" className="block text-white mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formState.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 rounded-lg bg-black/50 border border-yellow-500/20 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-white mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formState.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 rounded-lg bg-black/50 border border-yellow-500/20 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                  placeholder="your@email.com"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-white mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formState.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 rounded-lg bg-black/50 border border-yellow-500/20 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                  placeholder="How can we help?"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-white mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formState.message}
                  onChange={handleChange}
                  required
                  rows={4}
                  className="w-full px-4 py-2 rounded-lg bg-black/50 border border-yellow-500/20 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                  placeholder="Your message..."
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className={`w-full py-3 px-6 rounded-lg font-medium transition-colors ${
                  isSubmitting
                    ? 'bg-yellow-600 cursor-not-allowed'
                    : 'bg-yellow-500 hover:bg-yellow-400'
                } text-black`}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </Button>

              {submitStatus === 'success' && (
                <p className="text-green-400 text-center">
                  Message sent successfully!
                </p>
              )}
              {submitStatus === 'error' && (
                <p className="text-red-400 text-center">
                  Failed to send message. Please try again, or email zynvosocial@gmail.com.
                </p>
              )}
              <p className="text-center text-sm text-gray-400">
                We use your message to reply. Read how we handle personal
                information in the{' '}
                <Link href="/privacy" className="text-yellow-400 hover:underline">
                  privacy policy
                </Link>
                .
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ContactSection;
