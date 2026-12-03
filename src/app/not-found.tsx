import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found — Zynvo',
  robots: { index: false, follow: true },
};

const links = [
  { href: '/', label: 'Home' },
  { href: '/events', label: 'Campus events' },
  { href: '/clubs', label: 'College clubs' },
  { href: '/contact', label: 'Contact' },
  { href: '/privacy', label: 'Privacy policy' },
];

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0c0c0e] px-6 py-20 text-zinc-200">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-yellow-400">
        Zynvo
      </p>
      <h1 className="mt-4 text-6xl font-semibold tracking-tight text-white sm:text-7xl">
        404
      </h1>
      <p className="mt-4 max-w-md text-center text-lg text-zinc-300">
        That page is not on Zynvo. The event or club may have been removed, or
        the link may be missing a character.
      </p>
      <nav aria-label="Suggested pages" className="mt-8 flex flex-wrap justify-center gap-3">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-full border border-yellow-400/40 px-4 py-2 text-sm font-medium text-yellow-300 hover:bg-yellow-400 hover:text-black"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </main>
  );
}
