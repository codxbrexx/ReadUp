'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface BookmarksState {
  bookmarkedIds: string[];
  toggleBookmark: (id: string) => void;
  isBookmarked: (id: string) => boolean;
}

/**
 * Persisted bookmarks store for user-saved library passages.
 */
export const useBookmarksStore = create<BookmarksState>()(
  persist(
    (set, get) => ({
      bookmarkedIds: [],
      toggleBookmark: (id) =>
        set((state) => {
          const exists = state.bookmarkedIds.includes(id);
          return {
            bookmarkedIds: exists
              ? state.bookmarkedIds.filter((item) => item !== id)
              : [...state.bookmarkedIds, id],
          };
        }),
      isBookmarked: (id) => get().bookmarkedIds.includes(id),
    }),
    {
      name: 'readup-library-bookmarks',
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

