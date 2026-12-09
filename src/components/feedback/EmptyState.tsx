'use client';

import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

type Props = {
  icon: LucideIcon;
  title: string;
  description?: string;
  className?: string;
  /** Primary action (e.g. button) */
  children?: React.ReactNode;
};

/**
 * Centered empty list / no-results pattern — icon, title, optional body, optional actions.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  className,
  children,
}: Props) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center px-4 py-12 sm:py-14',
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div className="mb-4 flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-xl border border-app-border bg-app-surface">
        <Icon className="h-6 w-6 sm:h-7 sm:w-7 text-zinc-400" aria-hidden />
      </div>
      <h3 className="text-base sm:text-lg font-semibold text-zinc-100 max-w-md">{title}</h3>
      {description && (
        <p className="mt-2 text-sm sm:text-base text-zinc-400 max-w-md leading-relaxed">
          {description}
        </p>
      )}
      {children && <div className="mt-6 flex flex-col sm:flex-row gap-3">{children}</div>}
    </div>
  );
}
