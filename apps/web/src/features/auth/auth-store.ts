import { create } from 'zustand';

export type IdentityStatus = 'loading' | 'ready' | 'error';

interface IdentityState {
  status: IdentityStatus;
  uid: string | null;
  error: string | null;
  setReady: (uid: string) => void;
  setError: (message: string) => void;
}

/**
 * Who the current learner is. Each browser gets an anonymous Firebase identity so progress
 * is saved without a sign-up form; email accounts can later be linked to the same uid.
 * Tokens are never stored here: the Firebase SDK keeps and refreshes them.
 */
export const useIdentity = create<IdentityState>()((set) => ({
  status: 'loading',
  uid: null,
  error: null,
  setReady: (uid) => set({ status: 'ready', uid, error: null }),
  setError: (error) => set({ status: 'error', uid: null, error }),
}));
