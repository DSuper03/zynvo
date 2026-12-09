'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Search,
  CalendarDays,
  Users,
  User,
  MapPinned,
  ContactRound,
} from 'lucide-react';

const tabs = [
  { label: 'Discover', href: '/discover', icon: Search },
  { label: 'Events', href: '/events', icon: CalendarDays },
  { label: 'Clubs', href: '/clubs', icon: Users },
  { label: 'Map', href: '/club-map', icon: MapPinned },
  { label: 'People', href: '/zyncers', icon: ContactRound },
  { label: 'Profile', href: '/dashboard', icon: User },
];

export default function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-2 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto grid max-w-md grid-cols-6 gap-0.5 rounded-2xl border border-zinc-800 bg-app-sidebar/95 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur-md md:hidden"
    >
      {tabs.map(({ label, href, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-12 min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-[10px] font-medium transition duration-150 active:scale-95 motion-reduce:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400 ${active ? 'bg-yellow-400/10 text-yellow-300' : 'text-zinc-400 hover:bg-zinc-800/70 hover:text-white'}`}
          >
            <Icon aria-hidden className="h-4 w-4" />
            <span className="truncate">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
