'use client';
import { useEffect, useState, type ReactNode } from 'react';

/** Everyone receives the same public HTML. A valid local session enables the app UI. */
export default function PublicContentGate({
  publicContent,
  children,
}: {
  publicContent: ReactNode;
  children: ReactNode;
}) {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const sync = () =>
      setSignedIn(
        Boolean(localStorage.getItem('token')) &&
          sessionStorage.getItem('activeSession') === 'true'
      );
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('focus', sync);
    };
  }, []);
  return signedIn ? children : publicContent;
}
