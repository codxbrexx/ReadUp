'use client';

import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import type { ErrorPatternTag, LanguageVariety, SpellingBand } from './spelling-data';

export const SPELLING_INTERVAL_DAYS = [1, 3, 7, 14] as const;

export interface SpellingNotebookCard {
  /** Keyed by normalized target + variety so duplicates aren't created on repeated errors. */
  key: string;
  word: string;
  variety: LanguageVariety;
  band: SpellingBand;
  patternHint: string;
  reviewPrompt: string;
  acceptedForms: string[];
  intervalIndex: number;
  lastOutcome: 'independent' | 'repair' | 'missed';
  nextReviewAt: string;
  updatedAt: string;
}

export interface SpellingEvidence {
  firstTries: number;
  repairs: number;
  delayedRecalls: number;
  completedPackIds: string[];
  completedTileIds: string[];
  completedProofreadIds: string[];
}

interface SpellingOwnerSlice {
  band: SpellingBand;
  variety: LanguageVariety;
  notebook: Record<string, SpellingNotebookCard>;
  evidence: SpellingEvidence;
  processedAttempts: string[];
  patternMisses: Record<string, string[]>;
  completedErrorPatterns: string[];
}

const emptySlice = (): SpellingOwnerSlice => ({
  band: 'A2',
  variety: 'US',
  notebook: {},
  evidence: {
    firstTries: 0,
    repairs: 0,
    delayedRecalls: 0,
    completedPackIds: [],
    completedTileIds: [],
    completedProofreadIds: [],
  },
  processedAttempts: [],
  patternMisses: {},
  completedErrorPatterns: [],
});

interface SpellingState extends SpellingOwnerSlice {
  ownerUid: string;
  accounts: Record<string, SpellingOwnerSlice>;
  setOwnerUid: (uid: string) => void;
  setBand: (band: SpellingBand) => void;
  setVariety: (variety: LanguageVariety) => void;
  recordPracticeOutcome: (attemptId: string, kind: 'first-try' | 'repair') => void;
  markCompleted: (category: 'pack' | 'tile' | 'proofread', id: string) => void;
  saveToNotebook: (input: {
    word: string;
    variety: LanguageVariety;
    band: SpellingBand;
    patternHint: string;
    reviewPrompt: string;
    acceptedForms: string[];
    outcome?: 'independent' | 'repair' | 'missed';
  }) => void;
  gradeNotebookCard: (key: string, attemptId: string, outcome: 'independent' | 'repair' | 'missed' | 'skip') => void;
  removeNotebookCard: (key: string) => void;
  recordPatternMiss: (tag: ErrorPatternTag, targetId: string) => void;
  completeErrorPattern: (tag: ErrorPatternTag) => void;
}

const memoryStorage = new Map<string, string>();
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return window.localStorage.getItem(name);
    } catch {
      return memoryStorage.get(name) ?? null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      memoryStorage.set(name, value);
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      memoryStorage.delete(name);
    }
  },
};

export function notebookCardKey(word: string, variety: LanguageVariety): string {
  return `${word.trim().toLowerCase()}::${variety}`;
}

export function addDaysIso(days: number, from = new Date()): string {
  const next = new Date(from);
  next.setDate(next.getDate() + days);
  return next.toISOString();
}

function saveSlice(state: SpellingState, partial: Partial<SpellingOwnerSlice>): Partial<SpellingState> {
  const updated: SpellingOwnerSlice = {
    band: partial.band ?? state.band,
    variety: partial.variety ?? state.variety,
    notebook: partial.notebook ?? state.notebook,
    evidence: partial.evidence ?? state.evidence,
    processedAttempts: partial.processedAttempts ?? state.processedAttempts,
    patternMisses: partial.patternMisses ?? state.patternMisses,
    completedErrorPatterns: partial.completedErrorPatterns ?? state.completedErrorPatterns,
  };
  return {
    ...partial,
    accounts: { ...state.accounts, [state.ownerUid]: updated },
  };
}

export const useSpellingStore = create<SpellingState>()(
  persist(
    (set, get) => ({
      ownerUid: 'guest',
      accounts: {},
      ...emptySlice(),

      setOwnerUid: (uid) =>
        set((state) => {
          if (state.ownerUid === uid) return state;
          const currentSaved: SpellingOwnerSlice = {
            band: state.band,
            variety: state.variety,
            notebook: state.notebook,
            evidence: state.evidence,
            processedAttempts: state.processedAttempts,
            patternMisses: state.patternMisses,
            completedErrorPatterns: state.completedErrorPatterns,
          };
          const accounts = { ...state.accounts, [state.ownerUid]: currentSaved };
          const target = accounts[uid] ?? emptySlice();
          return {
            ownerUid: uid,
            accounts,
            ...target,
          };
        }),

      setBand: (band) => set((state) => saveSlice(state, { band })),
      setVariety: (variety) => set((state) => saveSlice(state, { variety })),

      recordPracticeOutcome: (attemptId, kind) =>
        set((state) => {
          if (state.processedAttempts.includes(attemptId)) return state;
          return saveSlice(state, {
            processedAttempts: [...state.processedAttempts.slice(-100), attemptId],
            evidence: {
              ...state.evidence,
              firstTries: state.evidence.firstTries + (kind === 'first-try' ? 1 : 0),
              repairs: state.evidence.repairs + (kind === 'repair' ? 1 : 0),
            },
          });
        }),

      markCompleted: (category, id) =>
        set((state) => {
          const ev = state.evidence;
          if (category === 'pack' && !ev.completedPackIds.includes(id)) {
            return saveSlice(state, { evidence: { ...ev, completedPackIds: [...ev.completedPackIds, id] } });
          }
          if (category === 'tile' && !ev.completedTileIds.includes(id)) {
            return saveSlice(state, { evidence: { ...ev, completedTileIds: [...ev.completedTileIds, id] } });
          }
          if (category === 'proofread' && !ev.completedProofreadIds.includes(id)) {
            return saveSlice(state, { evidence: { ...ev, completedProofreadIds: [...ev.completedProofreadIds, id] } });
          }
          return state;
        }),

      saveToNotebook: ({ word, variety, band, patternHint, reviewPrompt, acceptedForms, outcome = 'repair' }) =>
        set((state) => {
          const key = notebookCardKey(word, variety);
          const existing = state.notebook[key];
          const now = new Date();
          const card: SpellingNotebookCard = {
            key,
            word: word.trim(),
            variety,
            band,
            patternHint,
            reviewPrompt,
            acceptedForms,
            intervalIndex: existing ? existing.intervalIndex : 0,
            lastOutcome: existing ? existing.lastOutcome : outcome,
            nextReviewAt: existing ? existing.nextReviewAt : addDaysIso(SPELLING_INTERVAL_DAYS[0], now),
            updatedAt: now.toISOString(),
          };
          return saveSlice(state, {
            notebook: { ...state.notebook, [key]: card },
          });
        }),

      gradeNotebookCard: (key, attemptId, outcome) => {
        const state = get();
        const card = state.notebook[key];
        if (!card || outcome === 'skip') return;
        if (state.processedAttempts.includes(attemptId)) return;

        const nextIndex =
          outcome === 'independent'
            ? Math.min(SPELLING_INTERVAL_DAYS.length - 1, card.intervalIndex + 1)
            : 0;
        const now = new Date();
        const updatedCard: SpellingNotebookCard = {
          ...card,
          intervalIndex: nextIndex,
          lastOutcome: outcome,
          nextReviewAt: addDaysIso(SPELLING_INTERVAL_DAYS[nextIndex] ?? 1, now),
          updatedAt: now.toISOString(),
        };

        set((prev) =>
          saveSlice(prev, {
            processedAttempts: [...prev.processedAttempts.slice(-100), attemptId],
            notebook: { ...prev.notebook, [key]: updatedCard },
            evidence: {
              ...prev.evidence,
              delayedRecalls: prev.evidence.delayedRecalls + (outcome === 'independent' ? 1 : 0),
            },
          }),
        );
      },

      removeNotebookCard: (key) =>
        set((state) => {
          const next = { ...state.notebook };
          delete next[key];
          return saveSlice(state, { notebook: next });
        }),

      recordPatternMiss: (tag, targetId) =>
        set((state) => {
          const existing = state.patternMisses[tag] ?? [];
          if (existing.includes(targetId)) return state;
          return saveSlice(state, {
            patternMisses: { ...state.patternMisses, [tag]: [...existing, targetId] },
          });
        }),

      completeErrorPattern: (tag) =>
        set((state) => {
          const nextMisses = { ...state.patternMisses };
          delete nextMisses[tag];
          const completedErrorPatterns = state.completedErrorPatterns.includes(tag)
            ? state.completedErrorPatterns
            : [...state.completedErrorPatterns, tag];
          return saveSlice(state, { patternMisses: nextMisses, completedErrorPatterns });
        }),
    }),
    {
      name: 'readup-spelling-studio',
      version: 2,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({
        ownerUid,
        accounts,
        band,
        variety,
        notebook,
        evidence,
        processedAttempts,
        patternMisses,
        completedErrorPatterns,
      }) => ({
        ownerUid,
        accounts,
        band,
        variety,
        notebook,
        evidence,
        processedAttempts,
        patternMisses,
        completedErrorPatterns,
      }),
    },
  ),
);
