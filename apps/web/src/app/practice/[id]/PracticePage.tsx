'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, unwrapApiResponse } from '@/lib/api';
import { toast } from 'sonner';
import { useInterval } from '@/hooks/useInterval';
import { useHydrated } from '@/hooks/useHydrated';
import { useAuthStore } from '@/store/useAuthStore';
import type { Passage } from '@/lib/types';

export default function PracticeEnginePage() {
  const params = useParams();
  const router = useRouter();
  const passageId = params.id as string;
  const { isGuest, isAuthenticated } = useAuthStore();
  const hydrated = useHydrated();

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login');
    }
  }, [hydrated, isAuthenticated, router]);

  const [passage, setPassage] = useState<Passage | null>(null);
  const [words, setWords] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Pacing Engine State
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(250);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Refs for scrolling — use a wrapper div that we scroll manually
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!hydrated || !isAuthenticated || !passageId) return;

    let isMounted = true;

    const fetchPassage = async () => {
      try {
        const res = await api.get(`/passages/${passageId}`);
        const data = unwrapApiResponse<Passage>(res.data);
        if (isMounted && data) {
          setPassage(data);
          setWords(data.content.split(/\s+/));
        }
      } catch {
        if (isMounted) {
          toast.error('Failed to load passage.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void fetchPassage();

    return () => {
      isMounted = false;
    };
  }, [hydrated, isAuthenticated, passageId]);

  const handleStartSession = async () => {
    if (isGuest) {
      // Guest: just start local pacing, no API call
      setIsPlaying(true);
      return;
    }
    try {
      const res = await api.post('/practice/start', { passageId });
      const data = unwrapApiResponse<{ id: string }>(res.data);
      setSessionId(data?.id || null);
      setIsPlaying(true);
    } catch {
      toast.error('Failed to start session. Please try again.');
    }
  };

  const handleEndSession = async () => {
    setIsPlaying(false);
    if (isGuest) {
      // Guest: skip saving, prompt sign-up then go back
      toast.info('Sign up to save your progress and unlock quizzes!');
      router.push('/register');
      return;
    }
    if (!sessionId) return;
    try {
      await api.post(`/practice/end/${sessionId}`);
      router.push(`/practice/${passageId}/quiz`);
    } catch {
      toast.error('Failed to conclude session.');
    }
  };

  const togglePlay = () => {
    if (!isPlaying && !sessionId && !isGuest) {
      handleStartSession();
    } else if (!isPlaying && isGuest) {
      handleStartSession();
    } else {
      setIsPlaying((p) => !p);
    }
  };

  // Interval = 60s / WPM → ms per word
  const intervalMs = useMemo(() => (isPlaying ? (60 / wpm) * 1000 : null), [isPlaying, wpm]);

  // Main reading loop
  useInterval(() => {
    if (activeIndex < words.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else {
      handleEndSession();
    }
  }, intervalMs);

  // Timer
  useInterval(() => {
    setSecondsElapsed((prev) => prev + 1);
  }, isPlaying ? 1000 : null);

  // Auto-scroll — scroll the INNER div, not the word itself, to keep active word centered
  useEffect(() => {
    const container = scrollContainerRef.current;
    const activeWord = activeWordRef.current;
    if (!container || !activeWord) return;

    // Scroll the container so the active word sits in the vertical center
    const containerHeight = container.clientHeight;
    const wordTop = activeWord.offsetTop;
    const wordHeight = activeWord.offsetHeight;
    const targetScrollTop = wordTop - containerHeight / 2 + wordHeight / 2;

    container.scrollTo({ top: targetScrollTop, behavior: 'smooth' });
  }, [activeIndex]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };

  const progressPct = words.length > 0 ? Math.floor((activeIndex / words.length) * 100) : 0;

  if (isLoading) {
    return (
      <main className="flex-grow flex justify-center items-center">
        <span className="material-symbols-outlined text-4xl animate-spin text-primary">progress_activity</span>
      </main>
    );
  }

  if (!passage) return <div className="p-10 text-center text-on-surface">Passage not found.</div>;

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col selection:bg-primary-container selection:text-on-primary-container">
      {/* TopNavBar */}
      <nav className="bg-[#111319] w-full top-0 z-50 sticky">
        <div className="flex justify-between items-center w-full px-8 py-4 max-w-[1440px] mx-auto">
          <div className="flex items-center gap-12">
            <span className="text-xl font-black tracking-tighter text-[#eec224] font-label uppercase">Chronometer</span>
            <div className="hidden md:flex items-center gap-8 font-label uppercase tracking-widest text-[11px] font-bold">
              <span className="text-[#eec224] border-b-2 border-[#eec224] pb-1">Practice Active</span>
              {isGuest && (
                <span className="text-[#a5abb9] text-[10px]" style={{ background: 'rgba(165,171,185,0.08)', border: '1px solid rgba(165,171,185,0.15)', padding: '2px 8px' }}>
                  Guest Mode
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => router.push('/dashboard')}
            className="text-on-surface-variant hover:text-error transition-colors flex items-center justify-center p-1"
            title="Exit Practice"
          >
            <span className="material-symbols-outlined text-2xl">close</span>
          </button>
        </div>
      </nav>

      {/* Progress bar */}
      <div className="w-full h-px bg-surface-container-low">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Main Canvas */}
      <main className="flex-grow flex flex-col justify-between items-center px-4 py-8 max-w-[1440px] mx-auto w-full">

        {/* Live Stats */}
        <div className="w-full max-w-4xl flex justify-between items-end mb-8 px-4">
          <div className="flex flex-col">
            <span className="font-label text-[0.75rem] text-on-surface-variant tracking-widest uppercase mb-1">Pace</span>
            <div className="flex items-baseline gap-2">
              <span className="font-headline text-[3.5rem] leading-none text-primary">{wpm}</span>
              <span className="font-label text-sm text-on-surface-variant">WPM</span>
            </div>
          </div>
          <div className="flex gap-12 text-right">
            <div className="flex flex-col">
              <span className="font-label text-[0.75rem] text-on-surface-variant tracking-widest uppercase mb-1">Time</span>
              <span className="font-headline text-3xl leading-none text-on-surface">{formatTime(secondsElapsed)}</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-[0.75rem] text-on-surface-variant tracking-widest uppercase mb-1">Progress</span>
              <span className="font-headline text-3xl leading-none text-on-surface">{progressPct}%</span>
            </div>
          </div>
        </div>

        {/* Reading Field — overflow-y-auto allows JS scrollTo to work */}
        <div
          ref={scrollContainerRef}
          className="w-full max-w-4xl relative text-[1.5rem] md:text-[2.25rem] leading-[1.9] font-body text-on-surface-variant/40 px-4 select-none"
          style={{ height: '50vh', overflowY: 'auto', scrollbarWidth: 'none' }}
        >
          {/* Hide scrollbar cross-browser */}
          <style>{`div::-webkit-scrollbar{display:none}`}</style>

          {/* Top fade */}
          <div className="sticky top-0 left-0 right-0 h-24 bg-gradient-to-b from-surface to-transparent pointer-events-none z-10" />

          <div className="py-[12vh]">
            {words.map((word, idx) => {
              const isActive = idx === activeIndex;
              const isPast = idx < activeIndex;
              return (
                <span
                  key={idx}
                  ref={isActive ? activeWordRef : null}
                  className={`inline-block mr-[0.3em] transition-colors duration-150 ${
                    isActive
                      ? 'text-on-surface border-b-[3px] border-primary relative'
                      : isPast
                      ? 'text-on-surface/70'
                      : ''
                  }`}
                >
                  {word}
                  {isActive && (
                    <span className="absolute -bottom-[3px] left-0 w-full h-[3px] bg-primary blur-sm opacity-50" />
                  )}
                </span>
              );
            })}
          </div>

          {/* Bottom fade */}
          <div className="sticky bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-surface to-transparent pointer-events-none" />
        </div>

        {/* Ambient glow */}
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-surface-tint opacity-5 blur-[100px] pointer-events-none rounded-full z-0" />
      </main>

      {/* Bottom Controls */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant/15 p-6 mt-auto z-50 relative">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 font-label text-sm">

          {/* Play / Pause */}
          <button
            onClick={togglePlay}
            className="bg-primary text-on-primary font-bold text-xs uppercase px-8 py-3 tracking-widest hover:bg-primary-dim transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
            {isPlaying ? 'PAUSE' : sessionId || isGuest ? 'RESUME' : 'START'}
          </button>

          {/* Speed Slider */}
          <div className="flex items-center gap-4 w-full md:w-auto flex-grow justify-center px-8">
            <span className="material-symbols-outlined text-on-surface-variant text-lg">speed</span>
            <div className="flex flex-col w-full max-w-[300px] gap-2">
              <div className="flex justify-between text-xs text-on-surface-variant uppercase tracking-wider">
                <span>150</span>
                <span className="text-primary">Target: {wpm}</span>
                <span>800</span>
              </div>
              <input
                className="w-full h-1 bg-surface-container-high appearance-none cursor-pointer focus:outline-none accent-[#eec224]"
                max="800"
                min="150"
                type="range"
                value={wpm}
                onChange={(e) => setWpm(Number(e.target.value))}
              />
            </div>
          </div>

          {/* Reset */}
          <button
            onClick={() => {
              setIsPlaying(false);
              setActiveIndex(0);
              setSecondsElapsed(0);
              setSessionId(null);
            }}
            className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2 text-xs uppercase tracking-widest"
            title="Reset"
          >
            <span className="material-symbols-outlined">refresh</span>
            Reset
          </button>
        </div>
      </footer>
    </div>
  );
}
