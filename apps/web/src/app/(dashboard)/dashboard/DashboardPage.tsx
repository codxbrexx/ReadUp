'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';
import { motion } from 'framer-motion';
import { BookOpen, Clock, BarChart2, Zap } from 'lucide-react';

interface Passage {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  readingLevel: string;
}

// Static sample passages shown to guests
const GUEST_PASSAGES: Passage[] = [
  { id: 'demo-1', title: 'The Art of Deep Focus', content: 'In an age of constant distraction, the ability to focus deeply on a single task has become one of the most valuable and rare skills a person can possess. Scientists call this state "flow" — a mental state of complete immersion where time seems to stop and work becomes effortless.', wordCount: 312, readingLevel: 'A2' },
  { id: 'demo-2', title: 'Habits of Great Readers', content: 'Research consistently shows that the most successful people in the world share one common habit: they read voraciously. But it is not just the quantity of reading that matters — it is the quality of engagement. Active readers annotate, question, and connect ideas across texts.', wordCount: 486, readingLevel: 'B1' },
  { id: 'demo-3', title: 'The Science of Memory', content: 'Memory is not a recording device. Every time we recall a memory, we subtly alter it — a phenomenon psychologists call reconsolidation. This has profound implications for learning: repetition spaced over time is far more effective than cramming.', wordCount: 540, readingLevel: 'B2' },
];

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' } }),
};

export default function DashboardPage() {
  const { isGuest } = useAuthStore();
  const [passages, setPassages] = useState<Passage[]>([]);
  const [isLoading, setIsLoading] = useState(!isGuest);

  useEffect(() => {
    if (isGuest) {
      setPassages(GUEST_PASSAGES);
      setIsLoading(false);
      return;
    }

    const fetchPassages = async () => {
      try {
        const res = await api.get('/passages');
        setPassages(res.data.data || []);
      } catch {
        toast.error('Failed to load passages.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPassages();
  }, [isGuest]);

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
              <h2 className="font-label text-xs uppercase tracking-widest text-on-surface-variant">
                {isGuest ? 'Sample Passages' : 'Reading Library'}
              </h2>
              {isGuest && (
                <span className="font-label text-[10px] uppercase tracking-widest px-2 py-1" style={{ background: 'rgba(165,171,185,0.07)', border: '1px solid rgba(165,171,185,0.12)', color: 'rgba(165,171,185,0.4)' }}>
                  Preview Only
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {passages.map((passage, i) => (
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
                      <span className="px-2 py-1 bg-surface-container-highest text-primary font-label text-[10px] uppercase tracking-widest whitespace-nowrap">
                        {passage.readingLevel}
                      </span>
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
              ))}

              {passages.length === 0 && !isLoading && (
                <div className="col-span-full text-center py-20">
                  <p className="text-on-surface-variant font-label text-sm uppercase tracking-widest">
                    No passages available yet.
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
