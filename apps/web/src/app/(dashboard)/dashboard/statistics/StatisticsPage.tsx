'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, unwrapApiResponse } from '@/lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import type { ProgressRecord, PracticeSession } from '@/lib/types';
import { LevelBadge } from '@/components/ui';
import { TrendingUp, Clock, Zap, BookOpen } from 'lucide-react';

function getSessionDurationMinutes(session: PracticeSession): number {
  if (typeof session.readingTime === 'number') {
    return Math.round(session.readingTime / 60);
  }

  if (session.startTime && session.endTime) {
    const start = new Date(session.startTime).getTime();
    const end = new Date(session.endTime).getTime();
    return Math.max(0, Math.round((end - start) / 60000));
  }

  return 0;
}

export default function StatisticsPage() {
  const [progress, setProgress] = useState<ProgressRecord[]>([]);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [progressRes, sessionsRes] = await Promise.all([
          api.get('/progress'),
          api.get('/practice/sessions'),
        ]);
        const progressData = unwrapApiResponse<ProgressRecord[]>(progressRes.data);
        const sessionsData = unwrapApiResponse<PracticeSession[]>(sessionsRes.data);
        setProgress(Array.isArray(progressData) ? progressData : []);
        setSessions(Array.isArray(sessionsData) ? sessionsData : []);
      } catch {
        toast.error('Failed to load analytics data.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <main className="flex-1 flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
          <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant">Loading Analytics…</p>
        </div>
      </main>
    );
  }

  // Aggregate calculations
  const totalSessions = sessions.length;
  const completedSessions = sessions.filter((session) => session.completed ?? Boolean(session.endTime));
  const avgWpm = completedSessions.length > 0
    ? Math.round(completedSessions.reduce((a, s) => a + (s.wordsPerMinute || 0), 0) / completedSessions.length)
    : 0;
  const peakWpm = completedSessions.length > 0
    ? Math.round(Math.max(...completedSessions.map((s) => s.wordsPerMinute || 0)))
    : 0;
  const avgComprehension = completedSessions.length > 0
    ? Math.round(completedSessions.reduce((a, s) => a + (s.comprehensionScore || 0), 0) / completedSessions.length)
    : 0;
  const totalMinutes = sessions.reduce((total, session) => total + getSessionDurationMinutes(session), 0);

  // Chart data — last 12 completed sessions WPM
  const chartSessions = completedSessions.slice(0, 12).reverse();
  const chartMax = chartSessions.length > 0 ? Math.max(...chartSessions.map((s) => s.wordsPerMinute || 0), 100) : 100;

  const statCards = [
    { icon: <Zap size={20} />, label: 'Avg Speed', value: avgWpm ? `${avgWpm}` : '—', sub: 'WPM', color: '#eec224' },
    { icon: <TrendingUp size={20} />, label: 'Peak Velocity', value: peakWpm ? `${peakWpm}` : '—', sub: 'WPM', color: '#86efac' },
    { icon: <BookOpen size={20} />, label: 'Comprehension', value: avgComprehension ? `${avgComprehension}%` : '—', sub: 'avg accuracy', color: '#c084fc' },
    { icon: <Clock size={20} />, label: 'Time Read', value: totalMinutes ? `${totalMinutes}` : '0', sub: 'minutes', color: '#67e8f9' },
  ];

  return (
    <main className="flex-1 pt-8 p-6 md:p-12 md:pt-12 max-w-7xl mx-auto w-full">
      {/* Header */}
      <header className="mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-normal text-on-surface tracking-tight mb-2">
          Session Analytics
        </h1>
        <p className="font-label text-xs text-on-surface-variant uppercase tracking-widest">
          {totalSessions} sessions recorded across all passages
        </p>
      </header>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {statCards.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="p-6 flex flex-col gap-4 border border-outline-variant/15"
            style={{ background: '#111319' }}
          >
            <span style={{ color: s.color }}>{s.icon}</span>
            <div>
              <div className="font-headline text-4xl text-on-surface mb-1">{s.value}</div>
              <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{s.sub}</div>
            </div>
            <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant/50 border-t border-outline-variant/10 pt-3">
              {s.label}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Chart column */}
        <div className="lg:col-span-2 space-y-10">

          {/* WPM Trend Chart */}
          <section>
            <header className="flex justify-between items-end mb-6 pb-4 border-b border-outline-variant/20">
              <h2 className="font-headline text-2xl text-on-surface">Velocity Trend</h2>
              <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                Last {chartSessions.length} sessions
              </span>
            </header>

            {chartSessions.length === 0 ? (
              <div className="h-48 flex items-center justify-center border border-outline-variant/10"
                style={{ background: '#111319' }}>
                <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant opacity-40">
                  Complete sessions to see your trend
                </p>
              </div>
            ) : (
              <div className="h-48 flex items-end gap-1 px-2 py-4 relative border border-outline-variant/10"
                style={{ background: '#111319' }}>
                {/* Y axis hint */}
                <div className="absolute left-0 top-0 bottom-0 w-12 flex flex-col justify-between py-4 pl-2">
                  <span className="font-label text-[9px] text-on-surface-variant/40">{chartMax}</span>
                  <span className="font-label text-[9px] text-on-surface-variant/40">{Math.round(chartMax / 2)}</span>
                  <span className="font-label text-[9px] text-on-surface-variant/40">0</span>
                </div>
                <div className="flex items-end gap-1 flex-1 ml-10 h-full">
                  {chartSessions.map((s, i) => {
                    const currentWpm = s.wordsPerMinute || 0;
                    const h = Math.round((currentWpm / chartMax) * 100);
                    const isPeak = currentWpm === peakWpm;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full group">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${h}%` }}
                          transition={{ delay: i * 0.04, duration: 0.5 }}
                          className="w-full relative"
                          style={{
                            background: isPeak ? '#eec224' : 'rgba(238,194,36,0.25)',
                            minHeight: 2,
                          }}
                          title={`${Math.round(currentWpm)} WPM`}
                        >
                          {isPeak && (
                            <div className="absolute -top-5 left-1/2 -translate-x-1/2 font-label text-[8px] text-primary whitespace-nowrap">
                              Peak
                            </div>
                          )}
                        </motion.div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Sessions Table */}
          <section>
            <header className="flex justify-between items-end mb-6 pb-4 border-b border-outline-variant/20">
              <h2 className="font-headline text-2xl text-on-surface">Session History</h2>
              <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">
                {totalSessions} total
              </span>
            </header>

            {sessions.length === 0 ? (
              <div className="py-16 text-center border border-outline-variant/10" style={{ background: '#111319' }}>
                <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant opacity-40">
                  No sessions yet — start reading to track your progress
                </p>
                <Link href="/dashboard" className="inline-block mt-4">
                  <button className="font-label text-xs uppercase tracking-widest px-6 py-2.5 transition-all duration-150"
                    style={{ background: 'rgba(238,194,36,0.1)', border: '1px solid rgba(238,194,36,0.25)', color: '#eec224' }}>
                    Go to Library →
                  </button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full font-label text-xs">
                  <thead>
                    <tr className="border-b border-outline-variant/20 text-on-surface-variant uppercase tracking-widest">
                      <th className="text-left py-3 pr-6">Passage</th>
                      <th className="text-right py-3 pr-6">WPM</th>
                      <th className="text-right py-3 pr-6">Comprehension</th>
                      <th className="text-right py-3 pr-6">Words</th>
                      <th className="text-right py-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.slice(0, 15).map((s, i) => (
                      <tr
                        key={s.id}
                        className="border-b border-outline-variant/10 hover:bg-surface-container-low transition-colors"
                      >
                        <td className="py-3 pr-6 text-on-surface truncate max-w-[200px]">
                          {s.passage?.title || `Session ${i + 1}`}
                        </td>
                        <td className="py-3 pr-6 text-right" style={{ color: '#eec224' }}>
                          {s.wordsPerMinute ? Math.round(s.wordsPerMinute) : '—'}
                        </td>
                        <td className="py-3 pr-6 text-right text-on-surface-variant">
                          {typeof s.comprehensionScore === 'number' ? `${Math.round(s.comprehensionScore)}%` : '—'}
                        </td>
                        <td className="py-3 pr-6 text-right text-on-surface-variant">
                          {s.totalWords || s.passage?.wordCount || '—'}
                        </td>
                        <td className="py-3 text-right text-on-surface-variant">
                          {new Date(s.createdAt || s.startTime).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right column — Progress per level */}
        <div className="lg:col-span-1">
          <section>
            <header className="mb-6 pb-4 border-b border-outline-variant/20 flex justify-between items-end">
              <h2 className="font-headline text-2xl text-on-surface">By Level</h2>
              <span className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">CEFR</span>
            </header>

            {progress.length === 0 ? (
              <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant opacity-40 py-8 text-center">
                No level data yet
              </p>
            ) : (
              <div className="space-y-5">
                {progress.map((p) => (
                  <div key={p.id} className="group">
                    <div className="flex justify-between items-end mb-2">
                      <LevelBadge level={p.level} label={p.level?.cefrLevel || p.level?.name || 'Level'} />
                      <span className="font-label text-[10px] text-on-surface-variant">
                        {p.sessionsCompleted} sessions
                      </span>
                    </div>
                    <div className="h-px bg-surface-container-low">
                      <motion.div
                        className="h-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min((p.avgSpeed / 400) * 100, 100)}%` }}
                        transition={{ duration: 0.8 }}
                        style={{ background: '#eec224' }}
                      />
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="font-label text-[9px] text-on-surface-variant/40 uppercase tracking-widest">
                        {Math.round(p.avgSpeed)} WPM avg
                      </span>
                      <span className="font-label text-[9px] text-on-surface-variant/40 uppercase tracking-widest">
                        {Math.round(p.avgAccuracy)}% acc
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
