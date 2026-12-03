'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import axios from 'axios';
import { toast } from 'sonner';
import { resetAnalytics } from '@/lib/analytics';

interface UserData {
  name: string | null;
  profileAvatar: string | null;
}

const EMPTY_USER: UserData = { name: null, profileAvatar: null };

interface WarmupContextType {
  userData: UserData;
  loading: boolean;
}

const WarmupContext = createContext<WarmupContextType | undefined>(undefined);

export const useWarmup = () => {
  const context = useContext(WarmupContext);
  if (!context) {
    throw new Error('useWarmup must be used within a WarmupProvider');
  }
  return context;
};

interface WarmupProviderProps {
  children: ReactNode;
}

export const WarmupProvider: React.FC<WarmupProviderProps> = ({ children }) => {
  const pathname = usePathname();
  const onAuthPage = pathname === '/auth' || pathname?.startsWith('/auth/');
  const [token, setToken] = useState<string | null>();
  const [profile, setProfile] = useState<{ token: string; userData: UserData } | null>(null);

  useEffect(() => {
    const syncSession = () => {
      const active = sessionStorage.getItem('activeSession') === 'true';
      setToken(onAuthPage || !active ? null : localStorage.getItem('token'));
    };

    // The root provider stays mounted when sign-in navigates into the app.
    syncSession();
    window.addEventListener('storage', syncSession);
    window.addEventListener('focus', syncSession);
    return () => {
      window.removeEventListener('storage', syncSession);
      window.removeEventListener('focus', syncSession);
    };
  }, [pathname, onAuthPage]);

  useEffect(() => {
    if (!token || onAuthPage) return;

    const controller = new AbortController();

    const fetchUserData = async () => {
      try {
        const response = await axios.get<{
          msg: string;
          data: UserData;
        }>(
          `/api/v1/user/getSidebarUser`,
          {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!controller.signal.aborted) {
          setProfile({ token, userData: response.data.data });
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        if (axios.isAxiosError(error) && error.response?.status === 401) {
          // A response for an old session must not log out the new account.
          const storedToken = localStorage.getItem('token');
          if (storedToken === token) {
            resetAnalytics('session_expired');
            localStorage.removeItem('token');
            sessionStorage.removeItem('activeSession');
            setToken(null);
          } else {
            setToken(
              sessionStorage.getItem('activeSession') === 'true'
                ? storedToken
                : null
            );
          }
          setProfile(null);
          return;
        }

        console.error('Failed to fetch user data', error);
        setProfile({ token, userData: EMPTY_USER });
        toast.error('Could not load profile data. Please try again.');
      }
    };

    void fetchUserData();
    return () => controller.abort();
  }, [token, onAuthPage]);

  const currentProfile = profile?.token === token ? profile : null;
  const value = {
    userData: onAuthPage ? EMPTY_USER : currentProfile?.userData ?? EMPTY_USER,
    loading: !onAuthPage && token !== null && !currentProfile,
  };

  return (
    <WarmupContext.Provider value={value}>{children}</WarmupContext.Provider>
  );
};
