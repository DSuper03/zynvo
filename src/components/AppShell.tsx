'use client';

import type { ReactNode } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { Sidebar } from '@/components/Sidebar';
import MobileTabBar from '@/components/MobileTabBar';
import { cn } from '@/lib/utils';

/**
 * Shared frame for every logged-in product page: one page background,
 * one content width, one set of paddings, and a subtle route-enter
 * transition. Pages render their content directly inside it and should
 * not set their own page background or outer padding.
 */
export default function AppShell({
  children,
  width = 'default',
}: {
  children: ReactNode;
  /** `full` lets a page use the whole content area (maps, immersive views). */
  width?: 'default' | 'full';
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const reduce = useReducedMotion();

  // App pages scroll inside <main>, so the browser's normal document
  // scroll restoration does not reset this container on client navigation.
  // Reset it when the URL changes, including query-driven page transitions.
  const routeKey = `${pathname}?${searchParams.toString()}`;

  return (
    <div className="app-theme flex h-[100dvh] bg-app-bg text-zinc-100">
      <div className="hidden md:block">
        <Sidebar />
      </div>

      <main
        id="app-main"
        className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-app-bg scrollbar-thin"
      >
        <motion.div
          key={routeKey}
          onAnimationStart={() => {
            document.getElementById('app-main')?.scrollTo({ top: 0, behavior: 'auto' });
          }}
          // Opacity only: a transform here would become the containing block
          // for `position: fixed` modals rendered by pages.
          initial={{ opacity: reduce ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reduce ? 0 : 0.22, ease: 'easeOut' }}
          className={cn(
            'mx-auto w-full',
            width === 'default'
              ? 'max-w-7xl px-4 pb-28 pt-6 sm:px-6 md:px-8 md:pb-12 md:pt-8'
              : 'h-full'
          )}
        >
          {children}
        </motion.div>
      </main>

      <MobileTabBar />
    </div>
  );
}
