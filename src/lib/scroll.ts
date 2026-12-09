/**
 * In-app pages scroll inside <AppShell>'s <main id="app-main">, not the
 * window, so `window.scrollTo` is a no-op there. Scroll whichever one is
 * actually scrolling.
 */
export function scrollAppToTop(behavior: ScrollBehavior = 'smooth') {
  if (typeof window === 'undefined') return;
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const opts: ScrollToOptions = { top: 0, behavior: reduce ? 'auto' : behavior };
  document.getElementById('app-main')?.scrollTo(opts);
  window.scrollTo(opts);
}
