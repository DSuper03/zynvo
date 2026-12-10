import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { useCallback, useEffect } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { buildAuthHref } from '@/lib/authReturnTo';
import { persistReturnTo } from '@/lib/authReturnTo';
import { setSsoIntentBeforeOAuth } from '@/lib/ssoIntent';
import { useAuth, useSignIn } from '@clerk/nextjs';
import { FaGoogle } from 'react-icons/fa';
import { toast } from 'sonner';
import { useState } from 'react';

type NoTokenModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** If true, user has token but no active session - redirect to signin. If false/undefined, no token - redirect to signup */
  hasToken?: boolean;
  /** `event_register` uses copy for registering for events instead of AI features */
  variant?: 'default' | 'event_register';
};

export default function NoTokenModal({
  isOpen,
  onOpenChange,
  hasToken = false,
  variant = 'default',
}: NoTokenModalProps) {
  const pathname = usePathname();
  const { isLoaded, signIn } = useSignIn();
  const { isLoaded: sessionLoaded, isSignedIn } = useAuth();
  const [googleLoading, setGoogleLoading] = useState(false);
  const authHref = buildAuthHref(
    hasToken ? '/auth/signin' : '/auth/signup',
    pathname
  );
  const primaryLabel = hasToken ? 'Sign in' : 'Sign up';

  const closeOnly = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeOnly();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, closeOnly]);

  if (!isOpen) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closeOnly();
    }
  };

  const handleClose = () => {
    closeOnly();
  };

  const isEvent = variant === 'event_register';

  const handleGoogle = async () => {
    if (!isLoaded || !sessionLoaded || !signIn || googleLoading) return;
    const returnTo = window.location.pathname + window.location.search;
    persistReturnTo(returnTo);
    const callback = new URL('/auth/sso-callback', window.location.origin);
    callback.searchParams.set('intent', 'signup');
    callback.searchParams.set('returnTo', returnTo);
    setSsoIntentBeforeOAuth('signup');
    setGoogleLoading(true);
    try {
      if (isSignedIn) {
        window.location.assign(callback.toString());
        return;
      }
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: callback.toString(),
        redirectUrlComplete: callback.toString(),
      });
    } catch {
      toast.error('Could not start Google sign-in. Please try again or use another sign-in option.');
      setGoogleLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-slate-900 border border-yellow-400 rounded-xl shadow-lg max-w-md w-full mx-4 animate-in fade-in duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center gap-2 px-6 py-4 border-b border-gray-200">
          <ShieldAlert className="h-5 w-5 text-yellow-400" />
          <h3 className="text-lg font-semibold text-yellow-400">
            {isEvent ? 'Sign in to register' : 'Sign in required'}
          </h3>
        </div>

        {/* Body with image */}
        <div className="px-6 py-4 flex gap-4 items-center">
          {/* Info Section */}
          <div className="flex-1">
            {isEvent ? (
              <>
                <p className="text-white mb-4">
                  Create a free account or sign in to register for this event
                  and get your pass on Zynvo.
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-white">
                  <li>Secure your spot</li>
                  <li>Get your digital pass after you register</li>
                  <li>Manage tickets from your dashboard</li>
                </ul>
              </>
            ) : (
              <>
                <p className="text-white mb-4">
                  You need to be signed in to use AI features. Please sign in to
                  continue.
                </p>
                <ul className="list-disc pl-5 space-y-1 text-sm text-white">
                  <li>Access personalized answers</li>
                  <li>See your recent activity</li>
                  <li>Sync across devices</li>
                </ul>
              </>
            )}
          </div>
          {/* Image Section — PERFORMANCE: next/image for optimization */}
          <Image
            src="/modal/legomodalreminder.png"
            alt="Sign in illustration"
            width={160}
            height={160}
            className="w-40 h-40 object-contain"
          />
        </div>

        {/* Footer */}
        {isEvent && (
          <div className="px-6 pb-2">
            <button type="button" onClick={() => void handleGoogle()} disabled={!isLoaded || !sessionLoaded || googleLoading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-white px-4 py-3 font-medium text-slate-900 hover:bg-gray-100 disabled:opacity-60">
              <FaGoogle aria-hidden="true" /> {googleLoading ? 'Connecting...' : 'Continue with Google'}
            </button>
          </div>
        )}
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-gray-200">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-white hover:bg-red-400  rounded-md transition-colors duration-200"
          >
            Not now
          </button>
          <Link href={authHref} className="inline-flex">
            <button
              type="button"
              className="px-4 py-2 bg-yellow-500 text-black hover:bg-yellow-400 rounded-md transition-colors duration-200 font-medium"
            >
              {primaryLabel}
            </button>
          </Link>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        .animate-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}
