import type { Metadata } from 'next';
export const metadata: Metadata = { robots: { index: false, follow: false } };

import { Sidebar } from '@/components/Sidebar';
import MobileTabBar from '@/components/MobileTabBar';
import { WarmupProvider } from '@/components/WarmupProvider';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex flex-col md:flex-row h-screen bg-black">
      {/* Sidebar - hidden on mobile, visible on desktop */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Main content area - takes remaining width */}
      <main
        className={`
          min-w-0 flex-1 overflow-auto p-4 md:p-6
          bg-[#0c0c0e]
          pb-24 md:pb-6 /* Add padding-bottom for mobile to avoid content behind the tab bar */
        `}
      >
        <WarmupProvider>{children}</WarmupProvider>
      </main>

      {/* Mobile Tab Bar - only visible on mobile */}
      <MobileTabBar />
    </div>
  );
}
