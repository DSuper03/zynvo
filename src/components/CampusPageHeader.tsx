import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { FadeIn } from '@/components/motion';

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
    <FadeIn
      as="section"
      className={cn(
        'mb-8 flex flex-col justify-between gap-5 border-b border-app-border pb-6 sm:flex-row sm:items-end',
        className
      )}
    >
      <div className="min-w-0">
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.14em] text-yellow-400/90">
          {eyebrow}
        </p>
        <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight text-zinc-50 sm:text-4xl">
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
    </FadeIn>
  );
}
