'use client';

import { useQueryClient } from '@tanstack/react-query';
import { onIdTokenChanged, signInAnonymously } from 'firebase/auth';
import { type ReactNode, useEffect, useRef } from 'react';
import { useComprehensionStore } from '@/features/comprehension/comprehension-sync';
import { useSpellingStore } from '@/features/spelling/spelling-store';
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
  const setLoading = useIdentity((s) => s.setLoading);
  const setError = useIdentity((s) => s.setError);
  const { data: profile } = useProfile();
  const syncedFor = useRef<string | null>(null);
  const activeUidRef = useRef<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const clearRetryTimer = () => {
      if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
    };

    const signInWithRetry = (auth: ReturnType<typeof getClientAuth>, attempt = 0) => {
      if (cancelled || auth.currentUser) return;
      signInAnonymously(auth).catch((error: unknown) => {
        if (cancelled || auth.currentUser) return;
        const code =
          typeof error === 'object' && error !== null
            ? (error as { code?: unknown }).code
            : undefined;
        if (code === 'auth/network-request-failed' && attempt < 3) {
          clearRetryTimer();
          timer = setTimeout(() => {
            if (!cancelled && !auth.currentUser) {
              signInWithRetry(auth, attempt + 1);
            }
          }, 1200);
          return;
        }
        setError(identityErrorMessage(error));
      });
    };

    try {
      const auth = getClientAuth();
      const unsubscribe = onIdTokenChanged(auth, (user) => {
        if (user) {
          clearRetryTimer();
          if (activeUidRef.current && activeUidRef.current !== user.uid) {
            // Isolate cached user queries when switching accounts in the same browser session.
            queryClient.clear();
            syncedFor.current = null;
          }
          activeUidRef.current = user.uid;
          useSpellingStore.getState().setOwnerUid(user.uid);
          useComprehensionStore.getState().setOwnerUid(user.uid);
          setReady(user.uid, user.email);
          return;
        }
        if (activeUidRef.current) {
          queryClient.clear();
          syncedFor.current = null;
          activeUidRef.current = null;
          setLoading();
        }
        useSpellingStore.getState().setOwnerUid('guest');
        useComprehensionStore.getState().setOwnerUid('guest');
        signInWithRetry(auth);
      });
      return () => {
        cancelled = true;
        clearRetryTimer();
        unsubscribe();
      };
    } catch (error: unknown) {
      setError(identityErrorMessage(error));
    }
  }, [queryClient, setReady, setLoading, setError]);

  // Streaks and "today" are computed in the learner's time zone, so keep it current.
  useEffect(() => {
    const zone = browserTimeZone();
    if (!profile || !zone || syncedFor.current === profile.id || profile.timezone === zone) return;
    syncedFor.current = profile.id;
    api
      .updateMe({ timezone: zone })
      .then((updated) => {
        if (activeUidRef.current === updated.id) queryClient.setQueryData(queryKeys.me, updated);
      })
      .catch(() => {
        syncedFor.current = null;
      });
  }, [profile, queryClient]);

  return children;
}
