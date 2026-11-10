'use client';

import type { PracticeMode } from '@readup/types';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type FontSize = 'sm' | 'md' | 'lg' | 'xl';

export const FONT_SIZE_CLASSES: Record<FontSize, string> = {
  sm: 'text-lg',
  md: 'text-xl md:text-2xl',
  lg: 'text-2xl md:text-3xl',
  xl: 'text-3xl md:text-4xl',
};

interface ReaderPreferences {
  mode: PracticeMode;
  chunkSize: number;
  fontSize: FontSize;
  setMode: (mode: PracticeMode) => void;
  setChunkSize: (size: number) => void;
  setFontSize: (size: FontSize) => void;
}

/** Per-device reading preferences (FR-READ-5), remembered in local storage. */
export const useReaderPreferences = create<ReaderPreferences>()(
  persist(
    (set) => ({
      mode: 'MEASURE',
      chunkSize: 1,
      fontSize: 'md',
      setMode: (mode) => set({ mode }),
      setChunkSize: (chunkSize) => set({ chunkSize }),
      setFontSize: (fontSize) => set({ fontSize }),
    }),
    {
      name: 'readup-reader-preferences',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ mode, chunkSize, fontSize }) => ({ mode, chunkSize, fontSize }),
    },
  ),
);
