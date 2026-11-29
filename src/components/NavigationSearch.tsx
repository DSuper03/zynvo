'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search, X } from 'lucide-react';

const destinations = [
  {
    label: 'Discover',
    href: '/discover',
    description: 'Updates from around campus',
  },
  {
    label: 'Events',
    href: '/events',
    description: 'Find your next campus moment',
  },
  {
    label: 'Clubs',
    href: '/clubs',
    description: 'Find people who share your interests',
  },
  {
    label: 'Zyncers',
    href: '/zyncers',
    description: 'Meet the campus community',
  },
  {
    label: 'Club Map',
    href: '/club-map',
    description: 'Explore clubs on the map',
  },
  {
    label: 'Brands',
    href: '/brands',
    description: 'Student offers and campaigns',
  },
  {
    label: 'Leaderboard',
    href: '/leaderboard',
    description: 'Explore the campus rankings',
  },
  {
    label: 'Profile',
    href: '/dashboard',
    description: 'Your campus identity and tickets',
  },
];

export default function NavigationSearch({
  compact,
  onNavigate,
}: {
  compact: boolean;
  onNavigate?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [query, setQuery] = useState('');
  const open = () => {
    setQuery('');
    if (!dialog.current?.open) dialog.current?.showModal();
    input.current?.focus();
  };
  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if (!trigger.current?.getClientRects().length) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      )
        return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);
  const results = destinations.filter((item) =>
    `${item.label} ${item.description}`
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );
  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={open}
        aria-label="Find a page"
        aria-haspopup="dialog"
        title={compact ? 'Find a page (Ctrl/Cmd K)' : undefined}
        className={`flex h-10 w-full items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950 text-xs text-zinc-400 transition-colors hover:border-zinc-600 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400 ${compact ? 'justify-center' : 'px-3'}`}
      >
        <Search className="h-4 w-4 shrink-0" />
        {!compact && (
          <>
            <span className="flex-1 text-left">Find a page</span>
            <kbd className="rounded border border-zinc-700 px-1 text-[9px]">
              Ctrl K
            </kbd>
          </>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="navigation-search-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="w-[calc(100%_-_2rem)] max-w-lg rounded-2xl border border-zinc-700 bg-zinc-950 p-0 text-white shadow-2xl backdrop:bg-black/70"
      >
        <header className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <h2 id="navigation-search-title" className="text-sm font-semibold">
            Where to next?
          </h2>
          <button
            type="button"
            aria-label="Close navigation search"
            onClick={() => dialog.current?.close()}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="p-3">
          <label htmlFor="navigation-query" className="sr-only">
            Find a page
          </label>
          <input
            ref={input}
            id="navigation-query"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && results.length) {
                event.preventDefault();
                dialog.current
                  ?.querySelector<HTMLAnchorElement>('[data-navigation-result]')
                  ?.click();
              }
            }}
            placeholder="Search pages…"
            className="h-12 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
          />
          <nav
            aria-label="Page search results"
            className="mt-2 max-h-[50dvh] overflow-y-auto"
          >
            {results.map((item) => (
              <Link
                key={item.href}
                data-navigation-result
                href={item.href}
                onClick={() => {
                  dialog.current?.close();
                  onNavigate?.();
                }}
                className="flex items-center justify-between gap-3 rounded-xl px-3 py-3 hover:bg-zinc-800 focus-visible:bg-zinc-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400"
              >
                <span>
                  <span className="block text-sm font-medium">
                    {item.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-zinc-400">
                    {item.description}
                  </span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-zinc-500" />
              </Link>
            ))}
            {!results.length && (
              <p
                role="status"
                className="px-3 py-8 text-center text-sm text-zinc-400"
              >
                No pages match that search.
              </p>
            )}
          </nav>
        </div>
        <p className="border-t border-zinc-800 px-5 py-3 text-[11px] text-zinc-500">
          Tab to browse · Enter to open · Esc to close
        </p>
      </dialog>
    </>
  );
}
