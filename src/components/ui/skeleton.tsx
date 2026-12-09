import { cn } from '@/lib/utils';

/**
 * Loading placeholder. Uses an explicit zinc tone (not `bg-muted`) so it
 * reads correctly on the dark app background on every page, including
 * ones rendered outside <AppShell>.
 */
function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden
      className={cn(
        'animate-pulse rounded-md bg-zinc-800/70 motion-reduce:animate-none',
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
