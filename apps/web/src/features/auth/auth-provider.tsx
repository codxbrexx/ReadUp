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
    try {
      const auth = getClientAuth();
      return onAuthStateChanged(auth, (user) => {
        if (user) {
          setReady(user.uid);
          return;
        }
        signInAnonymously(auth).catch((error: unknown) => setError(identityErrorMessage(error)));
      });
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
