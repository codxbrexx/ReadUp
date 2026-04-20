'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, unwrapApiResponse } from '@/lib/api';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';
import { motion, type Variants } from 'framer-motion';
import { LevelBadge } from '@/components/ui';
import { usePassages } from '@/hooks/usePassages';
import type { Passage, ReadingLevel } from '@/lib/types';
import { BookOpen, Clock, BarChart2, Zap } from 'lucide-react';

// Static sample passages shown to guests
const GUEST_PASSAGES: Passage[] = [
  { id: 'demo-1', title: 'The Art of Deep Focus', content: 'In an age of constant distraction, the ability to focus deeply on a single task has become one of the most valuable and rare skills a person can possess. Scientists call this state "flow" - a mental state of complete immersion where time seems to stop and work becomes effortless.', wordCount: 312, levelId: 'guest-a2', level: { id: 'guest-a2', name: 'A2', order: 1, description: 'Elementary reader' } },
  { id: 'demo-2', title: 'Habits of Great Readers', content: 'Research consistently shows that the most successful people in the world share one common habit: they read voraciously. But it is not just the quantity of reading that matters - it is the quality of engagement. Active readers annotate, question, and connect ideas across texts.', wordCount: 486, levelId: 'guest-b1', level: { id: 'guest-b1', name: 'B1', order: 2, description: 'Intermediate reader' } },
  { id: 'demo-3', title: 'The Science of Memory', content: 'Memory is not a recording device. Every time we recall a memory, we subtly alter it - a phenomenon psychologists call reconsolidation. This has profound implications for learning: repetition spaced over time is far more effective than cramming.', wordCount: 540, levelId: 'guest-b2', level: { id: 'guest-b2', name: 'B2', order: 3, description: 'Upper intermediate reader' } },
];

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function DashboardPage() {
  const { isGuest } = useAuthStore();
  const [selectedLevelId, setSelectedLevelId] = useState<string>('');
  const [levels, setLevels] = useState<ReadingLevel[]>([]);
  const { passages: apiPassages, isLoading, error } = usePassages({
    levelId: selectedLevelId || undefined,
    enabled: !isGuest,
  });

  useEffect(() => {
    if (isGuest) {
      return;
    }

    async function fetchLevels() {
      try {
        const response = await api.get('/levels');
        const data = unwrapApiResponse<ReadingLevel[]>(response.data);
        setLevels(Array.isArray(data) ? data : []);
      } catch {
        toast.error('Failed to load reading levels.');
      }
    }

    void fetchLevels();
  }, [isGuest]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const passages = isGuest ? GUEST_PASSAGES : apiPassages;
  const visiblePassages = isGuest
    ? GUEST_PASSAGES.filter((passage) => !selectedLevelId || passage.levelId === selectedLevelId)
    : passages;
  const levelMap = new Map(levels.map((level) => [level.id, level]));
  const levelOptions = isGuest
    ? Array.from(
        new Map(
          GUEST_PASSAGES
            .map((passage) => passage.level)
            .filter((level): level is ReadingLevel => Boolean(level))
            .map((level) => [level.id, level])
        ).values()
      )
    : levels;

  return (
    <div className="py-16 px-6 bg-surface-container-lowest flex-grow">
      <div className="max-w-7xl mx-auto space-y-16">

        {/* Hero Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center space-y-4"
        >
          <h1 className="text-3xl md:text-5xl font-headline text-on-surface">
            The Architecture of Fluency
          </h1>
          <p className="text-on-surface-variant font-body max-w-xl mx-auto text-lg">
            Systematic tools designed to isolate and improve specific reading mechanics.
          </p>

          {/* Guest banner */}
          {isGuest && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="inline-flex items-center gap-3 mx-auto mt-2 px-5 py-3 font-label text-xs uppercase tracking-widest"
              style={{ background: 'rgba(238,194,36,0.06)', border: '1px solid rgba(238,194,36,0.15)', color: 'rgba(238,194,36,0.75)' }}
            >
              <Zap size={13} />
              You&apos;re in guest mode — progress is not saved.
              <Link href="/register" className="underline underline-offset-2" style={{ color: '#eec224' }}>
                Create account to unlock full access →
              </Link>
            </motion.div>
          )}
        </motion.div>

        {/* Stats Strip (hidden for guests) */}
        {!isGuest && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: <BookOpen size={18} />, label: 'Passages Available', value: passages.length.toString() },
              { icon: <Clock size={18} />, label: 'Avg. Session Time', value: '8 min' },
              { icon: <BarChart2 size={18} />, label: 'Avg. WPM', value: '—' },
              { icon: <Zap size={18} />, label: 'Streak', value: '—' },
            ].map((stat, i) => (
              <div key={i} className="bg-surface-container-low p-5 flex flex-col gap-3 border border-outline-variant/10">
                <span className="text-primary">{stat.icon}</span>
                <div>
                  <div className="font-headline text-2xl text-on-surface">{stat.value}</div>
                  <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant mt-1">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="flex justify-center flex-col items-center gap-4 py-20 text-primary">
            <span className="material-symbols-outlined text-4xl animate-spin">progress_activity</span>
            <p className="font-label text-sm uppercase tracking-widest">Loading Library…</p>
          </div>
        )}

        {/* Passages Bento Grid */}
        {!isLoading && (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h2 className="font-label text-xs uppercase tracking-widest text-on-surface-variant">
                  {isGuest ? 'Sample Passages' : 'Reading Library'}
                </h2>
                {isGuest && (
                  <span className="font-label text-[10px] uppercase tracking-widest px-2 py-1" style={{ background: 'rgba(165,171,185,0.07)', border: '1px solid rgba(165,171,185,0.12)', color: 'rgba(165,171,185,0.4)' }}>
                    Preview Only
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="level-filter" className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                  Level
                </label>
                <select
                  id="level-filter"
                  value={selectedLevelId}
                  onChange={(event) => setSelectedLevelId(event.target.value)}
                  className="px-3 py-2 font-label text-[11px] uppercase tracking-widest outline-none"
                  style={{
                    background: '#111319',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#e0e5f5',
                  }}
                >
                  <option value="">All</option>
                  {levelOptions.map((level) => (
                    <option key={level.id} value={level.id}>
                      {level.cefrLevel || level.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {visiblePassages.map((passage, i) => {
                const resolvedLevel = passage.level || levelMap.get(passage.levelId);

                return (
                <motion.div
                  key={passage.id}
                  custom={i}
                  initial="hidden"
                  animate="visible"
                  variants={cardVariants}
                  className="bg-surface-container-low p-10 flex flex-col relative group overflow-hidden border border-transparent hover:border-primary/20 transition-all duration-300"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative z-10 flex flex-col h-full">
                    <span className="material-symbols-outlined text-primary text-3xl mb-6">menu_book</span>
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-xl font-headline text-on-surface line-clamp-1 pr-4">{passage.title}</h3>
                      <LevelBadge level={resolvedLevel} />
                    </div>
                    <p className="text-on-surface-variant font-body mb-auto max-w-md line-clamp-3 opacity-60">
                      {passage.content}
                    </p>

                    <div className="mt-8 flex justify-between items-center border-t border-outline-variant/15 pt-4">
                      <span className="font-label text-xs text-on-surface-variant/50 uppercase tracking-widest">
                        {passage.wordCount} Words
                      </span>
                      {isGuest ? (
                        <Link href="/register">
                          <button className="text-on-surface-variant font-label text-xs uppercase tracking-widest font-bold hover:text-primary transition-colors flex items-center gap-2 duration-200">
                            Sign up to read
                            <span className="material-symbols-outlined text-[14px]">lock</span>
                          </button>
                        </Link>
                      ) : (
                        <Link href={`/practice/${passage.id}`}>
                          <button className="text-primary font-label text-xs uppercase tracking-widest font-bold hover:text-primary-dim transition-colors flex items-center gap-2 group-hover:translate-x-1 duration-200">
                            Start Practice
                            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.div>
                );
              })}

              {visiblePassages.length === 0 && !isLoading && (
                <div className="col-span-full text-center py-20">
                  <p className="text-on-surface-variant font-label text-sm uppercase tracking-widest">
                    No passages available for this level yet.
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
