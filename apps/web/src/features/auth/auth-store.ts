import { create } from 'zustand';

export type IdentityStatus = 'loading' | 'ready' | 'error';

interface IdentityState {
  status: IdentityStatus;
  uid: string | null;
  email: string | null;
  error: string | null;
  setReady: (uid: string, email?: string | null) => void;
  setLoading: () => void;
  setError: (message: string) => void;
}

/**
 * Tracks the active Firebase learner. An anonymous learner can link email credentials
 * and keep the same UID.
 * Tokens are never stored here: the Firebase SDK keeps and refreshes them.
 */
export const useIdentity = create<IdentityState>()((set) => ({
  status: 'loading',
  uid: null,
  email: null,
  error: null,
  setReady: (uid, email = null) => set({ status: 'ready', uid, email, error: null }),
  setLoading: () => set({ status: 'loading', uid: null, email: null, error: null }),
  setError: (error) => set({ status: 'error', uid: null, email: null, error }),
}));
