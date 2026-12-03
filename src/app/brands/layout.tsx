import { ReactNode } from 'react';
import Sidebar from '@/components/Sidebar';
import MobileTabBar from '@/components/MobileTabBar';

export default function BrandsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[#0c0c0e]">
      <div className="hidden md:block"><Sidebar /></div>
      <main className="min-w-0 flex-1 overflow-hidden pb-24 md:pb-0">
        {children}
      </main>
      <MobileTabBar />
    </div>
  );
}