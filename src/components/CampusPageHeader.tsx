import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export default function CampusPageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        'mb-7 flex flex-col justify-between gap-5 border-b border-zinc-800 pb-6 sm:flex-row sm:items-end',
        className
      )}
    >
      <div className="min-w-0">
        <p className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-yellow-300">
          <span
            aria-hidden
            className="h-1.5 w-1.5 rounded-full bg-yellow-400"
          />
          {eyebrow}
        </p>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-zinc-100 sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
