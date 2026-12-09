'use client';

/**
 * Event pages render inside the events section's <AppShell>, which already
 * provides the page background, padding and the mobile tab bar. This wrapper
 * used to add a second MobileTabBar and extra padding, so it is now a
 * passthrough kept for the existing layout import.
 */
export default function EventLayoutShell({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
