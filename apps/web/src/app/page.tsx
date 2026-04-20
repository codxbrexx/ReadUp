'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { motion } from 'framer-motion';
import { BookOpen, ArrowRight, Zap, BarChart2, BookMarked, UserX } from 'lucide-react';

const FEATURES = [
  {
    icon: <BookOpen size={22} />,
    title: 'Adaptive Passages',
    desc: 'CEFR-graded A1→C2 reading texts across dozens of topics.',
  },
  {
    icon: <Zap size={22} />,
    title: 'Live WPM Engine',
    desc: 'Real-time pacing engine with adjustable speed from 150–800 WPM.',
  },
  {
    icon: <BarChart2 size={22} />,
    title: 'Progress Analytics',
    desc: 'Track speed, comprehension, and accuracy across every session.',
  },
  {
    icon: <BookMarked size={22} />,
    title: 'Vocabulary Vault',
    desc: 'Save words you encounter and review them with spaced repetition.',
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  // After hydration: if already logged in, send straight to dashboard
  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [hydrated, isAuthenticated, router]);

  // While we check auth — show nothing to avoid flash
  if (!hydrated) return null;

  // Authenticated users are being redirected — don't flash landing
  if (isAuthenticated) return null;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(160deg, #060810 0%, #0c0e12 60%, #0f1118 100%)' }}
    >
      {/* ── Nav ── */}
      <nav className="w-full px-8 py-5 flex justify-between items-center max-w-7xl mx-auto">
        <span className="font-headline text-2xl font-bold" style={{ color: '#eec224' }}>
          ReadUp
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="font-label text-xs uppercase tracking-widest px-4 py-2 transition-colors duration-150"
            style={{ color: 'rgba(165,171,185,0.7)' }}
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="font-label text-xs uppercase tracking-widest font-bold px-4 py-2 transition-all duration-150"
            style={{ background: 'linear-gradient(135deg,#eec224,#f59e0b)', color: '#0c0e12' }}
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* ── Hero ── */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="max-w-3xl mx-auto"
        >
          <div
            className="inline-flex items-center gap-2 mb-6 px-3 py-1.5 font-label text-[10px] uppercase tracking-widest"
            style={{ background: 'rgba(238,194,36,0.08)', border: '1px solid rgba(238,194,36,0.18)', color: 'rgba(238,194,36,0.75)' }}
          >
            <Zap size={11} />
            English Reading Practice Platform
          </div>

          <h1 className="font-headline text-5xl md:text-7xl font-bold leading-tight mb-6" style={{ color: '#e0e5f5' }}>
            Read deeper.{' '}
            <span style={{ color: '#eec224' }}>Think sharper.</span>
            <br />Every day.
          </h1>

          <p className="font-label text-base md:text-lg mb-10 max-w-xl mx-auto" style={{ color: 'rgba(165,171,185,0.65)' }}>
            A structured reading practice platform that helps you improve speed, comprehension, and vocabulary — one session at a time.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 font-label font-bold text-sm uppercase tracking-widest px-8 py-4"
                style={{ background: 'linear-gradient(135deg,#eec224,#f59e0b)', color: '#0c0e12' }}
              >
                Start for Free
                <ArrowRight size={16} />
              </motion.button>
            </Link>
            <Link href="/login">
              <button
                className="flex items-center gap-2 font-label text-sm uppercase tracking-widest px-8 py-4 transition-all duration-150"
                style={{ border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(165,171,185,0.7)' }}
              >
                <UserX size={14} />
                Try as Guest
              </button>
            </Link>
          </div>
        </motion.div>

        {/* ── Feature grid ── */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-24 max-w-5xl mx-auto w-full"
        >
          {FEATURES.map((f, i) => (
            <div
              key={i}
              className="p-6 text-left flex flex-col gap-3 transition-all duration-200"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <span style={{ color: '#eec224' }}>{f.icon}</span>
              <h3 className="font-label text-sm font-bold uppercase tracking-widest" style={{ color: '#e0e5f5' }}>
                {f.title}
              </h3>
              <p className="font-label text-xs leading-relaxed" style={{ color: 'rgba(165,171,185,0.55)' }}>
                {f.desc}
              </p>
            </div>
          ))}
        </motion.div>
      </main>

      {/* ── Footer ── */}
      <footer className="text-center py-8 px-6">
        <p className="font-label text-[10px] uppercase tracking-widest" style={{ color: 'rgba(165,171,185,0.25)' }}>
          © 2025 ReadUp — Read deeper. Think sharper.
        </p>
      </footer>
    </div>
  );
}
