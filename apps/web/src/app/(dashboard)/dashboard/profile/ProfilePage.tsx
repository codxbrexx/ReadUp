'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { api, unwrapApiResponse } from '@/lib/api';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import type { AuthUser, PracticeSession } from '@/lib/types';
import { LogOut, Zap, BookOpen, Clock, Trophy } from 'lucide-react';

const ACHIEVEMENTS = [
  { id: 'initiate', icon: 'local_fire_department', label: 'Initiate', desc: '1 Session', unlock: (t: number) => t >= 1 },
  { id: 'voracious', icon: 'menu_book', label: 'Voracious', desc: '10 Sessions', unlock: (t: number) => t >= 10 },
  { id: 'velocity', icon: 'speed', label: 'Velocity', desc: '300 WPM avg', unlock: (_: number, wpm: number) => wpm >= 300 },
  { id: 'scholar', icon: 'school', label: 'Scholar', desc: '25 Sessions', unlock: (t: number) => t >= 25 },
  { id: 'flawless', icon: 'diamond', label: 'Flawless', desc: '95%+ Comprehension', unlock: (_: number, __: number, comp: number) => comp >= 95 },
  { id: 'marathon', icon: 'timer', label: 'Marathon', desc: '5h reading time', unlock: (_: number, __: number, ___: number, mins: number) => mins >= 300 },
];

export default function ProfilePage() {
  const { user: storeUser, logout } = useAuthStore();
  const router = useRouter();
  const [profile, setProfile] = useState<AuthUser | null>(null);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, sessionsRes] = await Promise.all([
          api.get('/users/profile'),
          api.get('/practice/sessions'),
        ]);
        const profileData = unwrapApiResponse<AuthUser>(profileRes.data);
        const sessionsData = unwrapApiResponse<PracticeSession[]>(sessionsRes.data);
        setProfile(profileData);
        setSessions(Array.isArray(sessionsData) ? sessionsData : []);
      } catch {
        toast.error('Failed to load profile data.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (isLoading) {
    return (
      <main className="flex-1 flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
          <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant">Loading Profile…</p>
        </div>
      </main>
    );
  }

  // Derived stats from real session data
  const completed = sessions.filter((session) => session.completed ?? Boolean(session.endTime));
  const totalSessions = completed.length;
  const avgWpm = totalSessions > 0
    ? Math.round(completed.reduce((a, s) => a + (s.wordsPerMinute || 0), 0) / totalSessions)
    : 0;
  const avgComprehension = totalSessions > 0
    ? Math.round(completed.reduce((a, s) => a + (s.comprehensionScore || 0), 0) / totalSessions)
    : 0;
  const totalWords = sessions.reduce((a, s) => a + (s.totalWords || s.passage?.wordCount || 0), 0);
  const totalReadingMins = sessions.reduce((total, session) => {
    if (typeof session.readingTime === 'number') {
      return total + Math.round(session.readingTime / 60);
    }
    if (session.startTime && session.endTime) {
      return total + Math.max(0, Math.round((new Date(session.endTime).getTime() - new Date(session.startTime).getTime()) / 60000));
    }
    return total;
  }, 0);

  const displayUser = profile || storeUser;
  const initials = displayUser?.name
    ? displayUser.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  const statItems = [
    { icon: <BookOpen size={18} />, label: 'Sessions', value: totalSessions },
    { icon: <Zap size={18} />, label: 'Avg WPM', value: avgWpm || '—' },
    { icon: <Trophy size={18} />, label: 'Comprehension', value: avgComprehension ? `${avgComprehension}%` : '—' },
    { icon: <Clock size={18} />, label: 'Time Read', value: totalReadingMins ? `${totalReadingMins}m` : '—' },
  ];

  return (
    <main className="flex-1 p-6 md:p-12 lg:p-16 max-w-7xl mx-auto w-full space-y-16">

      {/* Profile Header */}
      <section className="flex flex-col md:flex-row items-start md:items-center gap-8">
        {/* Avatar — initials-based, no external image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-24 h-24 md:w-32 md:h-32 flex items-center justify-center shrink-0 select-none"
          style={{
            background: 'linear-gradient(135deg, rgba(238,194,36,0.15) 0%, rgba(238,194,36,0.05) 100%)',
            border: '1px solid rgba(238,194,36,0.2)',
          }}
        >
          <span className="font-headline text-4xl md:text-5xl" style={{ color: '#eec224' }}>
            {initials}
          </span>
        </motion.div>

        <div>
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="font-headline text-4xl md:text-6xl text-on-surface leading-none tracking-tight mb-3 capitalize"
          >
            {displayUser?.name || 'Reader'}
          </motion.h1>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="font-label text-xs uppercase tracking-widest px-3 py-1"
              style={{ background: 'rgba(238,194,36,0.1)', border: '1px solid rgba(238,194,36,0.2)', color: '#eec224' }}
            >
              {displayUser?.role === 'ADMIN' ? 'Admin' : 'Reader'}
            </span>
            <span className="font-label text-xs text-on-surface-variant uppercase tracking-widest">
              {displayUser?.email}
            </span>
            {displayUser?.createdAt && (
              <span className="font-label text-xs text-on-surface-variant/40 uppercase tracking-widest">
                Joined {new Date(displayUser.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Stat Grid */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statItems.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.07 }}
            className="p-8 flex flex-col justify-between border border-outline-variant/15 min-h-[140px]"
            style={{ background: '#111319' }}
          >
            <span className="text-primary mb-4">{s.icon}</span>
            <div>
              <div className="font-headline text-4xl text-on-surface mb-1">{s.value}</div>
              <div className="font-label text-[10px] uppercase tracking-widest text-on-surface-variant">{s.label}</div>
            </div>
          </motion.div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* ── Progress Goals ── */}
        <section className="space-y-8">
          <h2 className="font-headline text-3xl text-on-surface">Reading Goals</h2>
          <div className="space-y-7">
            {[
              { label: 'Sessions Completed', value: totalSessions, target: 50, color: '#eec224' },
              { label: 'Reading Velocity', value: avgWpm, target: 400, color: '#86efac', suffix: ' WPM' },
              { label: 'Words Absorbed', value: totalWords, target: 50000, color: '#c084fc' },
            ].map((goal, i) => {
              const pct = Math.min(Math.round((goal.value / goal.target) * 100), 100);
              return (
                <div key={i} className="group">
                  <div className="flex justify-between items-end mb-2">
                    <span className="font-label text-xs uppercase tracking-widest text-on-surface">{goal.label}</span>
                    <span className="font-label text-[10px] text-on-surface-variant">
                      {goal.value.toLocaleString()}{goal.suffix || ''} / {goal.target.toLocaleString()}{goal.suffix || ''}
                    </span>
                  </div>
                  <div className="h-px w-full bg-surface-container-low">
                    <motion.div
                      className="h-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.3 + i * 0.1, duration: 0.8 }}
                      style={{ background: goal.color }}
                    />
                  </div>
                  <p className="font-label text-[9px] text-right mt-1 text-on-surface-variant/40 uppercase tracking-widest">
                    {pct}%
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Achievements ── */}
        <section className="space-y-8">
          <h2 className="font-headline text-3xl text-on-surface">Achievements</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ACHIEVEMENTS.map((ach) => {
              const unlocked = ach.unlock(totalSessions, avgWpm, avgComprehension, totalReadingMins);
              return (
                <div
                  key={ach.id}
                  className="p-5 flex flex-col items-center text-center border border-outline-variant/15 transition-all duration-200"
                  style={{
                    background: unlocked ? 'rgba(238,194,36,0.06)' : 'rgba(255,255,255,0.02)',
                    borderColor: unlocked ? 'rgba(238,194,36,0.2)' : 'rgba(255,255,255,0.06)',
                    opacity: unlocked ? 1 : 0.4,
                    filter: unlocked ? 'none' : 'grayscale(1)',
                  }}
                >
                  <span
                    className="material-symbols-outlined text-2xl mb-3"
                    style={{ fontVariationSettings: "'FILL' 1", color: unlocked ? '#eec224' : 'rgba(165,171,185,0.5)' }}
                  >
                    {ach.icon}
                  </span>
                  <span className="font-label text-[10px] uppercase tracking-widest text-on-surface mb-1">{ach.label}</span>
                  <span className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant/50">{ach.desc}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* ── Account Actions ── */}
      <section className="pt-12 border-t border-surface-container-high flex flex-col sm:flex-row gap-4 items-start">
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 font-label text-xs uppercase tracking-widest px-5 py-3 transition-all duration-150"
          style={{ border: '1px solid rgba(237,127,100,0.3)', color: '#ed7f64' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(237,127,100,0.06)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <LogOut size={14} />
          Sign Out
        </button>
        {displayUser?.id && (
          <p className="font-label text-[9px] uppercase tracking-widest text-on-surface-variant/30 self-center">
            ID: {displayUser.id}
          </p>
        )}
      </section>
    </main>
  );
}
