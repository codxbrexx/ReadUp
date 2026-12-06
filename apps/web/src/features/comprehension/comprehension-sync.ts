'use client';

import type { ComprehensionAttempt, CreateComprehensionAttemptRequest } from '@readup/types';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { useIdentity } from '@/features/auth/auth-store';
import { api, queryKeys } from '@/lib/api';

interface ComprehensionOwnerSlice {
  localAttempts: ComprehensionAttempt[];
  pendingQueue: CreateComprehensionAttemptRequest[];
}

interface ComprehensionLocalState extends ComprehensionOwnerSlice {
  ownerUid: string;
  accounts: Record<string, ComprehensionOwnerSlice>;
  setOwnerUid: (uid: string) => void;
  enqueueAttempt: (req: CreateComprehensionAttemptRequest) => void;
  markSynced: (attemptId: string, saved: ComprehensionAttempt) => void;
}

const memoryMap = new Map<string, string>();
const safeStorage: StateStorage = {
  getItem: (k) => {
    try {
      return window.localStorage.getItem(k);
    } catch {
      return memoryMap.get(k) ?? null;
    }
  },
  setItem: (k, v) => {
    try {
      window.localStorage.setItem(k, v);
    } catch {
      memoryMap.set(k, v);
    }
  },
  removeItem: (k) => {
    try {
      window.localStorage.removeItem(k);
    } catch {
      memoryMap.delete(k);
    }
  },
};

function saveSlice(
  state: ComprehensionLocalState,
  nextSlice: ComprehensionOwnerSlice,
): Partial<ComprehensionLocalState> {
  return {
    ...nextSlice,
    accounts: { ...state.accounts, [state.ownerUid]: nextSlice },
  };
}

export const useComprehensionStore = create<ComprehensionLocalState>()(
  persist(
    (set) => ({
      ownerUid: 'guest',
      accounts: {},
      localAttempts: [],
      pendingQueue: [],

      setOwnerUid: (uid) =>
        set((state) => {
          if (state.ownerUid === uid) return state;
          const accounts = {
            ...state.accounts,
            [state.ownerUid]: { localAttempts: state.localAttempts, pendingQueue: state.pendingQueue },
          };
          const target = accounts[uid] ?? { localAttempts: [], pendingQueue: [] };
          return {
            ownerUid: uid,
            accounts,
            ...target,
          };
        }),

      enqueueAttempt: (req) =>
        set((state) => {
          if (
            state.pendingQueue.some((p) => p.attemptId === req.attemptId) ||
            state.localAttempts.some((a) => a.attemptId === req.attemptId)
          ) {
            return state;
          }
          const optimistic: ComprehensionAttempt = {
            ...req,
            id: req.attemptId,
            details: req.details ?? {},
            createdAt: new Date().toISOString(),
          };
          return saveSlice(state, {
            localAttempts: [optimistic, ...state.localAttempts].slice(0, 40),
            pendingQueue: [...state.pendingQueue, req],
          });
        }),

      markSynced: (attemptId, saved) =>
        set((state) =>
          saveSlice(state, {
            pendingQueue: state.pendingQueue.filter((p) => p.attemptId !== attemptId),
            localAttempts: [saved, ...state.localAttempts.filter((a) => a.attemptId !== attemptId)].slice(0, 40),
          }),
        ),
    }),
    {
      name: 'readup-comprehension-lab',
      version: 2,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ ownerUid, accounts, localAttempts, pendingQueue }) => ({
        ownerUid,
        accounts,
        localAttempts,
        pendingQueue,
      }),
    },
  ),
);

let nextSeq = 1;
export function createAttemptId(prefix: string): string {
  nextSeq += 1;
  return `${prefix}-${Date.now()}-${nextSeq}`;
}

const inFlightAttempts = new Set<string>();

export function useComprehensionSync() {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const queryClient = useQueryClient();
  const pendingQueue = useComprehensionStore((s) => s.pendingQueue);
  const enqueueAttempt = useComprehensionStore((s) => s.enqueueAttempt);
  const markSynced = useComprehensionStore((s) => s.markSynced);

  const sendOne = useCallback(
    async (req: CreateComprehensionAttemptRequest): Promise<boolean> => {
      if (inFlightAttempts.has(req.attemptId)) return true;
      inFlightAttempts.add(req.attemptId);
      try {
        const saved = await api.comprehension.recordAttempt(req);
        markSynced(req.attemptId, saved);
        return true;
      } catch {
        return false;
      } finally {
        inFlightAttempts.delete(req.attemptId);
      }
    },
    [markSynced],
  );

  const flushPending = useCallback(async () => {
    if (!identityReady) return;
    const queue = useComprehensionStore.getState().pendingQueue;
    for (const item of queue) {
      const ok = await sendOne(item);
      if (!ok) break;
    }
    void queryClient.invalidateQueries({ queryKey: queryKeys.comprehension });
  }, [identityReady, queryClient, sendOne]);

  useEffect(() => {
    if (identityReady && pendingQueue.length > 0) {
      void flushPending();
    }
  }, [identityReady, pendingQueue.length, flushPending]);

  // Retry queued writes as soon as network connectivity returns without requiring a page reload.
  useEffect(() => {
    if (!identityReady) return;
    const onOnline = () => {
      if (useComprehensionStore.getState().pendingQueue.length > 0) {
        void flushPending();
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [identityReady, flushPending]);

  const record = useCallback(
    async (req: CreateComprehensionAttemptRequest): Promise<'synced' | 'pending'> => {
      enqueueAttempt(req);
      if (!identityReady) return 'pending';
      const ok = await sendOne(req);
      if (ok) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.comprehension });
        return 'synced';
      }
      return 'pending';
    },
    [enqueueAttempt, identityReady, queryClient, sendOne],
  );

  return { record, flushPending, pendingCount: pendingQueue.length };
}
