import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  alternates: { canonical: '/delete-account' },
};

export default function DeleteAccountLayout({ children }: { children: ReactNode }) {
  return children;
}
