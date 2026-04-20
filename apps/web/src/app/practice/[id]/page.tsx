'use client';

import { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { useInterval } from '@/hooks/useInterval';

interface Passage {
  id: string;
  title: string;
  content: string;
  wordCount: number;
}

export default function PracticeEnginePage() {
  const params = useParams();
  const router = useRouter();
  const passageId = params.id as string;

  const [passage, setPassage] = useState<Passage | null>(null);
  const [words, setWords] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Pacing Engine State
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(250);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Refs for scrolling
  const containerRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fetchPassage = async () => {
      try {
        const res = await api.get(`/passages/${passageId}`);
        setPassage(res.data.data);
        const splitWords = res.data.data.content.split(/\s+/);
        setWords(splitWords);
      } catch (err) {
        toast.error('Failed to load passage for practice.');
      } finally {
        setIsLoading(false);
      }
    };
    if (passageId) fetchPassage();
  }, [passageId]);

  const handleStartSession = async () => {
    try {
      const res = await api.post('/practice/start', { passageId });
      setSessionId(res.data.data.id);
      setIsPlaying(true);
    } catch (err) {
      toast.error('Failed to start session. Please try again.');
    }
  };

  const handleEndSession = async () => {
    if (!sessionId) return;
    setIsPlaying(false);
    try {
      await api.post(`/practice/end/${sessionId}`);
      // Proceed to the Quiz organically
      router.push(`/practice/${passageId}/quiz`);
    } catch (err) {
      toast.error('Failed to conclude session properly.');
    }
  };

  const togglePlay = () => {
    if (!sessionId) {
      handleStartSession();
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  // Mathematical pacing interval formulation
  const intervalMs = useMemo(() => {
    return isPlaying ? (60 / wpm) * 1000 : null;
  }, [isPlaying, wpm]);

  // Main Reading Loop
  useInterval(() => {
    if (activeIndex < words.length - 1) {
      setActiveIndex((prev) => prev + 1);
    } else {
      // Reached the end
      handleEndSession();
    }
  }, intervalMs);

  // Global Time Tracker (runs every 1s if playing)
  useInterval(() => {
    setSecondsElapsed((prev) => prev + 1);
  }, isPlaying ? 1000 : null);

  // Auto-scroll logic: Keep activeWordRef in center view
  useEffect(() => {
    if (activeWordRef.current && containerRef.current) {
      // smooth scroll into view block center
      activeWordRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'center',
      });
    }
  }, [activeIndex]);

  const formatTime = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const progressPercentage = words.length > 0 ? Math.floor((activeIndex / words.length) * 100) : 0;

  if (isLoading) {
    return (
      <main className="flex-grow flex justify-center items-center">
        <span className="material-symbols-outlined text-4xl animate-spin text-primary">progress_activity</span>
      </main>
    );
  }

  if (!passage) return <div className="p-10 text-center">Passage not found.</div>;

  return (
    <div className="bg-surface text-on-surface font-body min-h-screen flex flex-col selection:bg-primary-container selection:text-on-primary-container">
      {/* TopNavBar */}
      <nav className="bg-[#111319] w-full docked full-width top-0 z-50">
        <div className="flex justify-between items-center w-full px-8 py-4 max-w-[1440px] mx-auto">
          <div className="flex items-center gap-12">
            <span className="text-xl font-black tracking-tighter text-[#eec224] font-label uppercase">CHRONOMETER</span>
            <div className="hidden md:flex items-center gap-8 font-label uppercase tracking-widest text-[11px] font-bold">
              <span className="text-[#eec224] border-b-2 border-[#eec224] pb-1">Practice Mode Active</span>
            </div>
          </div>
          <button onClick={() => router.push('/')} className="text-on-surface-variant hover:text-error transition-colors flex items-center justify-center p-1" title="Exit Practice">
              <span className="material-symbols-outlined text-2xl">close</span>
          </button>
        </div>
      </nav>

      {/* Main Canvas */}
      <main className="flex-grow flex flex-col justify-between items-center px-4 py-8 relative max-w-[1440px] mx-auto w-full overflow-hidden">
        
        {/* Live Stats Header */}
        <div className="w-full max-w-4xl flex justify-between items-end mb-8 px-4 z-20">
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
              <span className="font-headline text-3xl leading-none text-on-surface">{progressPercentage}%</span>
            </div>
          </div>
        </div>

        {/* The Reading Field (Auto-scrolling container) */}
        <div className="w-full max-w-4xl relative text-[1.5rem] md:text-[2.25rem] leading-[1.8] font-body text-on-surface-variant/40 px-4 select-none h-[50vh] overflow-hidden" ref={containerRef}>
          {/* Focus Gradient Overlay (Top) */}
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-surface to-transparent z-10 pointer-events-none"></div>
          
          <div className="py-[15vh]">
            {words.map((word, idx) => {
              const isActive = idx === activeIndex;
              const isPast = idx < activeIndex;
              return (
                <span
                  key={idx}
                  ref={isActive ? activeWordRef : null}
                  className={`inline-block mr-[0.3em] transition-colors duration-200 ${isActive ? 'text-on-surface border-b-[3px] border-primary relative' : isPast ? 'text-on-surface' : ''}`}
                >
                  {word}
                  {isActive && <span className="absolute -bottom-[3px] left-0 w-full h-[3px] bg-primary blur-[2px] opacity-50"></span>}
                </span>
              );
            })}
          </div>

          {/* Focus Gradient Overlay (Bottom) */}
          <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-surface to-transparent z-10 pointer-events-none"></div>
        </div>

        {/* Ambient Glow for Canvas */}
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-surface-tint opacity-5 blur-[100px] pointer-events-none rounded-full z-10"></div>
      </main>

      {/* Bottom Controls */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant/15 p-6 mt-auto z-50 relative">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 font-label text-sm">
          
          {/* Main Action Play/Pause */}
          <button 
            onClick={togglePlay}
            className="bg-primary text-on-primary font-bold text-xs uppercase px-8 py-3 tracking-widest hover:bg-primary-dim transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              {isPlaying ? 'pause' : 'play_arrow'}
            </span>
            {isPlaying ? 'PAUSE' : sessionId ? 'RESUME' : 'START INITIATION'}
          </button>

          {/* Speed Control */}
          <div className="flex items-center gap-4 w-full md:w-auto flex-grow justify-center px-8">
            <span className="material-symbols-outlined text-on-surface-variant text-lg">speed</span>
            <div className="flex flex-col w-full max-w-[300px] gap-2">
              <div className="flex justify-between text-xs text-on-surface-variant uppercase tracking-wider">
                <span>150</span>
                <span className="text-primary">Target: {wpm}</span>
                <span>800</span>
              </div>
              <input 
                className="w-full h-1 bg-surface-container-high appearance-none cursor-pointer focus:outline-none" 
                max="800" 
                min="150" 
                type="range" 
                value={wpm}
                onChange={(e) => setWpm(Number(e.target.value))}
              />
            </div>
          </div>

          {/* Toggles & Settings */}
          <div className="flex items-center gap-8">
            {/* Reset Action */}
            <button 
              onClick={() => {
                setIsPlaying(false);
                setActiveIndex(0);
                setSecondsElapsed(0);
                setSessionId(null);
              }}
              className="text-on-surface-variant hover:text-primary transition-colors flex items-center gap-2 text-xs uppercase tracking-widest" title="Restart Session"
            >
              <span className="material-symbols-outlined">refresh</span> Reset
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
