'use client';

import type { PracticeMode } from '@readup/types';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type FontSize = 'sm' | 'md' | 'lg' | 'xl';
export type FontFamily = 'literata' | 'editorial' | 'hyperlegible' | 'mono';
export type LineSpacing = 'compact' | 'comfortable' | 'relaxed';

export const FONT_SIZE_CLASSES: Record<FontSize, string> = {
  sm: 'text-lg',
  md: 'text-xl md:text-2xl',
  lg: 'text-2xl md:text-3xl',
  xl: 'text-3xl md:text-4xl',
};

export const FONT_FAMILY_CLASSES: Record<FontFamily, string> = {
  literata: 'font-reader-literata',
  editorial: 'font-reader-editorial',
  hyperlegible: 'font-reader-hyperlegible',
  mono: 'font-reader-mono',
};

export const LINE_SPACING_CLASSES: Record<LineSpacing, string> = {
  compact: 'leading-[1.5]',
  comfortable: 'leading-[1.75]',
  relaxed: 'leading-[2.0]',
};

interface ReaderPreferences {
  mode: PracticeMode;
  chunkSize: number;
  fontSize: FontSize;
  fontFamily: FontFamily;
  lineSpacing: LineSpacing;
  setMode: (mode: PracticeMode) => void;
  setChunkSize: (size: number) => void;
  setFontSize: (size: FontSize) => void;
  setFontFamily: (family: FontFamily) => void;
  setLineSpacing: (spacing: LineSpacing) => void;
}

/** Per-device reading preferences (FR-READ-5), remembered in local storage. */
export const useReaderPreferences = create<ReaderPreferences>()(
  persist(
    (set) => ({
      mode: 'MEASURE',
      chunkSize: 1,
      fontSize: 'md',
      fontFamily: 'literata',
      lineSpacing: 'comfortable',
      setMode: (mode) => set({ mode }),
      setChunkSize: (chunkSize) => set({ chunkSize }),
      setFontSize: (fontSize) => set({ fontSize }),
      setFontFamily: (fontFamily) => set({ fontFamily }),
      setLineSpacing: (lineSpacing) => set({ lineSpacing }),
    }),
    {
      name: 'readup-reader-preferences',
      version: 2,
      migrate: (persistedState) => {
        const raw = (typeof persistedState === 'object' && persistedState !== null
          ? persistedState
          : {}) as Partial<ReaderPreferences>;
        return {
          mode: raw.mode ?? 'MEASURE',
          chunkSize: typeof raw.chunkSize === 'number' ? raw.chunkSize : 1,
          fontSize: raw.fontSize ?? 'md',
          fontFamily: raw.fontFamily ?? 'literata',
          lineSpacing: raw.lineSpacing ?? 'comfortable',
        } as ReaderPreferences;
      },
      storage: createJSONStorage(() => localStorage),
      partialize: ({ mode, chunkSize, fontSize, fontFamily, lineSpacing }) => ({
        mode,
        chunkSize,
        fontSize,
        fontFamily,
        lineSpacing,
      }),
    },
  ),
);
