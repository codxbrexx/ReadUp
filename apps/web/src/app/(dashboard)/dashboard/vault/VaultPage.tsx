'use client';

import { useEffect, useState } from 'react';
import { api, unwrapApiResponse } from '@/lib/api';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import type { SavedVocabularyEntry, VocabularyWord } from '@/lib/types';
import { BookMarked, Trash2, Layers } from 'lucide-react';

const PARTS_OF_SPEECH_COLOR: Record<string, string> = {
  noun: 'rgba(238,194,36,0.12)',
  verb: 'rgba(100,180,255,0.10)',
  adjective: 'rgba(100,220,160,0.10)',
  adverb: 'rgba(200,130,255,0.10)',
  default: 'rgba(165,171,185,0.07)',
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.05, duration: 0.35 } }),
  exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
};

interface NormalizedSavedWord {
  id: string;
  savedAt?: string;
  reviewCount: number;
  word: VocabularyWord;
}

function isSavedVocabularyEntry(
  entry: SavedVocabularyEntry | VocabularyWord
): entry is SavedVocabularyEntry {
  return 'word' in entry;
}

function normalizeSavedWords(payload: SavedVocabularyEntry[] | VocabularyWord[]): NormalizedSavedWord[] {
  return payload
    .map((entry) => {
      if (isSavedVocabularyEntry(entry) && entry.word) {
        return {
          id: entry.id,
          savedAt: entry.savedAt || entry.createdAt,
          reviewCount: entry.reviewCount || 0,
          word: entry.word,
        };
      }

      return {
        id: entry.id,
        savedAt: entry.createdAt,
        reviewCount: 0,
        word: entry as VocabularyWord,
      };
    })
    .filter((entry) => entry.word?.id);
}

export default function VaultPage() {
  const [saved, setSaved] = useState<NormalizedSavedWord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    const fetchVocab = async () => {
      try {
        const res = await api.get('/vocabulary/saved');
        const data = unwrapApiResponse<SavedVocabularyEntry[] | VocabularyWord[]>(res.data);
        setSaved(Array.isArray(data) ? normalizeSavedWords(data) : []);
      } catch {
        toast.error('Failed to load Vault data.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchVocab();
  }, []);

  const handleUnsave = async (wordId: string, savedId: string) => {
    try {
      await api.delete(`/vocabulary/unsave/${wordId}`);
      setSaved((prev) => prev.filter((s) => s.id !== savedId));
      toast.success('Word removed from Vault');
    } catch {
      toast.error('Failed to remove word');
    }
  };

  const partsOfSpeech = ['all', ...Array.from(new Set(saved.map((s) => s.word?.partOfSpeech).filter(Boolean)))];
  const filtered = filter === 'all' ? saved : saved.filter((s) => s.word?.partOfSpeech === filter);

  if (isLoading) {
    return (
      <main className="flex-1 flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
          <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant">Loading Vault…</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 pt-8 p-6 md:p-12 md:pt-12 max-w-7xl mx-auto w-full">
      {/* Header */}
      <header className="mb-10 pb-8 border-b border-surface-container-low">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <BookMarked size={20} className="text-primary" />
              <h1 className="font-headline text-4xl md:text-5xl font-normal text-on-surface tracking-tight">
                Lexicon Vault
              </h1>
            </div>
            <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant">
              Personal Dictionary — {saved.length} {saved.length === 1 ? 'word' : 'words'} saved
            </p>
          </div>

          {/* Filter chips */}
          {saved.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {partsOfSpeech.map((pos) => (
                <button
                  key={pos}
                  onClick={() => setFilter(pos as string)}
                  className="font-label text-[10px] uppercase tracking-widest px-3 py-1.5 transition-all duration-150"
                  style={{
                    background: filter === pos ? 'rgba(238,194,36,0.15)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${filter === pos ? 'rgba(238,194,36,0.4)' : 'rgba(255,255,255,0.08)'}`,
                    color: filter === pos ? '#eec224' : 'rgba(165,171,185,0.6)',
                  }}
                >
                  {pos}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Empty state */}
      {saved.length === 0 && (
        <div className="flex flex-col items-center justify-center py-40 text-center">
          <Layers size={48} className="text-on-surface-variant opacity-20 mb-6" />
          <h2 className="font-headline text-3xl text-on-surface mb-3">Vault is Empty</h2>
          <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant opacity-50">
            Complete practice sessions to capture vocabulary words.
          </p>
        </div>
      )}

      {/* Word Grid */}
      {filtered.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filtered.map((savedWord, i) => {
              const word = savedWord.word;
              if (!word) return null;
              const partOfSpeechKey = word.partOfSpeech?.toLowerCase() || 'default';
              const posColor = PARTS_OF_SPEECH_COLOR[partOfSpeechKey] || PARTS_OF_SPEECH_COLOR.default;

              return (
                <motion.div
                  key={savedWord.id}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  variants={cardVariants}
                  className="bg-surface-container-low p-8 border border-outline-variant/15 flex flex-col relative group overflow-hidden"
                >
                  {/* Accent stripe */}
                  <div
                    className="absolute top-0 left-0 right-0 h-0.5 transition-colors duration-300"
                    style={{ background: 'rgba(238,194,36,0.0)' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = '#eec224')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(238,194,36,0)')}
                  />

                  <div className="flex justify-between items-start mb-5">
                    <div>
                      <h3 className="font-headline text-3xl text-primary capitalize mb-1">{word.word}</h3>
                      {word.partOfSpeech && (
                        <span
                          className="font-label text-[9px] uppercase tracking-widest px-2 py-0.5"
                          style={{ background: posColor, color: 'rgba(165,171,185,0.7)' }}
                        >
                          {word.partOfSpeech}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleUnsave(word.id, savedWord.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 text-on-surface-variant hover:text-error"
                      title="Remove from Vault"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Definition */}
                  <div
                    className="p-4 mb-5 font-body text-base leading-relaxed text-on-surface-variant"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                  {word.meaning || 'Definition unavailable'}
                  </div>

                  {/* Example */}
                  {word.example && (
                    <p className="font-body text-sm italic text-on-surface-variant/50 mb-5 line-clamp-2">
                      &ldquo;{word.example}&rdquo;
                    </p>
                  )}

                  {/* Footer */}
                  <div className="mt-auto flex justify-between items-center pt-4 border-t border-outline-variant/10 font-label text-[10px] uppercase tracking-widest text-on-surface-variant/40">
                    <span>
                      {savedWord.savedAt ? `Saved ${new Date(savedWord.savedAt).toLocaleDateString()}` : 'Saved word'}
                    </span>
                    <span>Reviewed {savedWord.reviewCount}×</span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Filter empty state */}
      {filtered.length === 0 && saved.length > 0 && (
        <div className="text-center py-24">
          <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant opacity-50">
            No {filter} words in your vault yet.
          </p>
        </div>
      )}
    </main>
  );
}
