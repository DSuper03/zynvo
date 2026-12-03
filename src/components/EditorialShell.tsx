import Link from 'next/link';
import type { ReactNode } from 'react';
export default function EditorialShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#faf7ef] text-zinc-900">
      <header className="border-b border-zinc-200 bg-yellow-300">
        <nav
          aria-label="Public navigation"
          className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5"
        >
          <Link href="/" className="text-xl font-bold tracking-tight">
            Zynvo
          </Link>
          <div className="flex flex-wrap gap-5 text-sm font-medium">
            <Link href="/events">Events</Link>
            <Link href="/clubs">Clubs</Link>
            <Link href="/guides">Guides</Link>
            <Link href="/about">About</Link>
          </div>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:py-14">{children}</main>
      <footer className="border-t border-zinc-200">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-5 py-8 text-xs text-zinc-600">
          <p>
            © {new Date().getFullYear()} Zynvo. Campus events, clubs, and
            practical guides.
          </p>
          <div className="flex gap-4">
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
