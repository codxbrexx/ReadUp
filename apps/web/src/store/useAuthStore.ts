import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  login: (user: User, token: string) => void;
  loginAsGuest: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isGuest: false,
      login: (user, token) => set({ user, token, isAuthenticated: true, isGuest: false }),
      loginAsGuest: () =>
        set({
          user: { id: 'guest', email: '', name: 'Guest', role: 'GUEST' },
          token: null,
          isAuthenticated: true,
          isGuest: true,
        }),
      logout: () => set({ user: null, token: null, isAuthenticated: false, isGuest: false }),
    }),
    {
      name: 'readup-auth-storage',
    }
  )
);
