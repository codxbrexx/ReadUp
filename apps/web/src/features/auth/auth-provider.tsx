'use client';

import { useQueryClient } from '@tanstack/react-query';
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { type ReactNode, useEffect, useRef } from 'react';
import { api, queryKeys } from '@/lib/api';
import { getClientAuth, identityErrorMessage } from '@/lib/firebase';
import { useIdentity } from './auth-store';
import { useProfile } from './use-profile';

function browserTimeZone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const setReady = useIdentity((s) => s.setReady);
  const setError = useIdentity((s) => s.setError);
  const { data: profile } = useProfile();
  const syncedFor = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const signInWithRetry = (auth: ReturnType<typeof getClientAuth>, attempt = 0) => {
      signInAnonymously(auth).catch((error: unknown) => {
        if (cancelled) return;
        const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined;
        if (code === 'auth/network-request-failed' && attempt < 3) {
          timer = setTimeout(() => signInWithRetry(auth, attempt + 1), 1200);
          return;
        }
        setError(identityErrorMessage(error));
      });
    };

    try {
      const auth = getClientAuth();
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
          setReady(user.uid);
          return;
        }
        signInWithRetry(auth);
      });
      return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
        unsubscribe();
      };
    } catch (error: unknown) {
      setError(identityErrorMessage(error));
    }
  }, [setReady, setError]);

  // Streaks and "today" are computed in the learner's time zone, so keep it current.
  useEffect(() => {
    const zone = browserTimeZone();
    if (!profile || !zone || syncedFor.current === profile.id || profile.timezone === zone) return;
    syncedFor.current = profile.id;
    api
      .updateMe({ timezone: zone })
      .then((updated) => queryClient.setQueryData(queryKeys.me, updated))
      .catch(() => {
        syncedFor.current = null;
      });
  }, [profile, queryClient]);

  return children;
}
