'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, LogOut, Menu, X } from 'lucide-react';
import { FaGooglePlay } from 'react-icons/fa';
import { useAuth } from '@/context/authContex';
import { APP_DOWNLOAD_PATH, PLAY_STORE_URL } from '@/lib/playstore';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'For Students', href: '/for-students' },
  { label: 'For Clubs', href: '/for-clubs' },
  { label: 'For Colleges', href: '/for-colleges' },
  { label: 'Guides', href: '/guides' },
  { label: 'About', href: '/about' },
] as const;

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black';

function isActivePath(pathname: string | null, href: string) {
  if (!pathname) return false;
  return pathname === href || pathname.startsWith(href + '/');
}

const LandingHeader = () => {
  const { user, hardLogout, login, isLoggedIn } = useAuth();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = useCallback((returnFocus = false) => {
    setMenuOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  }, []);

  // Close the mobile menu on Escape and whenever the route changes.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu(true);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const avatarSrc =
    user?.pfp ||
    `https://api.dicebear.com/6.x/lorelei/svg?seed=${encodeURIComponent(user?.name || 'user')}&size=64`;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto w-full max-w-7xl px-3 pt-3 sm:px-6">
        <div
          className={cn(
            'rounded-2xl border transition-[background-color,border-color,box-shadow] duration-300',
            menuOpen
              ? 'border-yellow-300/25 bg-black shadow-[0_12px_40px_rgba(0,0,0,0.35)]'
              : isScrolled
                ? 'border-yellow-300/25 bg-black/85 shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-md supports-[backdrop-filter]:bg-black/75'
                : 'border-transparent bg-black'
          )}
        >
          <div className="flex h-16 items-center justify-between gap-3 px-3 sm:px-4">
            <Link
              href="/"
              aria-label="Zynvo home"
              className={cn(
                'group inline-flex items-center gap-2.5 rounded-xl',
                focusRing
              )}
            >
              <Image
                src="/zynvo-new-logo.png"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 rounded-lg object-cover ring-2 ring-yellow-300/0 transition duration-200 group-hover:rotate-[-6deg] group-hover:ring-yellow-300"
                priority
              />
              <span className="text-base font-black tracking-tight text-yellow-300 sm:text-lg">
                Zynvo
              </span>
            </Link>

            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-1 lg:flex"
            >
              {NAV_LINKS.map(({ label, href }) => {
                const active = isActivePath(pathname, href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'relative rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                      active
                        ? 'text-yellow-300'
                        : 'text-white/75 hover:bg-white/5 hover:text-yellow-300',
                      focusRing
                    )}
                  >
                    {label}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-yellow-300"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden items-center gap-2 lg:flex">
              <Link
                href={APP_DOWNLOAD_PATH}
                className={cn(
                  'inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-white/80 transition-colors hover:bg-white/5 hover:text-yellow-300',
                  focusRing
                )}
              >
                <FaGooglePlay aria-hidden="true" className="h-3.5 w-3.5" />
                Get App
              </Link>
              {isLoggedIn ? (
                <>
                  <button
                    type="button"
                    onClick={login}
                    className={cn(
                      'grid h-10 w-10 place-items-center overflow-hidden rounded-full border-2 border-yellow-300/40 transition duration-200 hover:scale-105 hover:border-yellow-300',
                      focusRing
                    )}
                    aria-label="Open profile"
                  >
                    <img
                      src={avatarSrc}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={hardLogout}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-yellow-300 hover:text-yellow-300',
                      focusRing
                    )}
                  >
                    <LogOut aria-hidden="true" className="h-4 w-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/signin"
                    className={cn(
                      'rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-yellow-300 hover:text-yellow-300',
                      focusRing
                    )}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/signup"
                    className={cn(
                      'group inline-flex items-center gap-1.5 rounded-xl bg-yellow-300 px-4 py-2 text-sm font-bold text-black transition hover:-translate-y-0.5 hover:bg-yellow-400',
                      focusRing
                    )}
                  >
                    Join free
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </Link>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              {!isLoggedIn && (
                <Link
                  href="/auth/signup"
                  className={cn(
                    'rounded-xl bg-yellow-300 px-3.5 py-2 text-xs font-bold text-black transition-colors hover:bg-yellow-400',
                    focusRing
                  )}
                >
                  Join free
                </Link>
              )}
              <button
                ref={toggleRef}
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                aria-controls="audience-menu"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                className={cn(
                  'grid h-10 w-10 place-items-center rounded-xl border border-white/20 text-white transition-colors hover:border-yellow-300 hover:text-yellow-300',
                  focusRing
                )}
              >
                {menuOpen ? (
                  <X aria-hidden="true" className="h-5 w-5" />
                ) : (
                  <Menu aria-hidden="true" className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {menuOpen && (
              <motion.nav
                id="audience-menu"
                aria-label="Mobile navigation"
                initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="overflow-hidden lg:hidden"
              >
                <div className="border-t border-white/10 px-3 pb-4 pt-3">
                  <ul className="flex flex-col gap-1">
                    {NAV_LINKS.map(({ label, href }) => {
                      const active = isActivePath(pathname, href);
                      return (
                        <li key={href}>
                          <Link
                            href={href}
                            onClick={() => closeMenu()}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'flex items-center justify-between rounded-xl px-3 py-3 text-base font-semibold transition-colors',
                              active
                                ? 'bg-yellow-300 text-black'
                                : 'text-white/85 hover:bg-white/5 hover:text-yellow-300',
                              focusRing
                            )}
                          >
                            {label}
                            <ArrowUpRight
                              aria-hidden="true"
                              className="h-4 w-4 opacity-60"
                            />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a
                      data-app-download="navbar_mobile"
                      href={PLAY_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        'inline-flex items-center justify-center gap-2 rounded-xl border border-yellow-300/40 px-3 py-3 text-sm font-semibold text-yellow-300 transition-colors hover:bg-yellow-300 hover:text-black',
                        focusRing
                      )}
                    >
                      <FaGooglePlay
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                      />
                      Google Play
                    </a>
                    {isLoggedIn ? (
                      <button
                        type="button"
                        onClick={() => {
                          closeMenu();
                          hardLogout();
                        }}
                        className={cn(
                          'inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-3 py-3 text-sm font-semibold text-white transition-colors hover:border-yellow-300 hover:text-yellow-300',
                          focusRing
                        )}
                      >
                        <LogOut aria-hidden="true" className="h-4 w-4" />
                        Logout
                      </button>
                    ) : (
                      <Link
                        href="/auth/signin"
                        onClick={() => closeMenu()}
                        className={cn(
                          'inline-flex items-center justify-center rounded-xl border border-white/20 px-3 py-3 text-sm font-semibold text-white transition-colors hover:border-yellow-300 hover:text-yellow-300',
                          focusRing
                        )}
                      >
                        Sign In
                      </Link>
                    )}
                  </div>
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default LandingHeader;
