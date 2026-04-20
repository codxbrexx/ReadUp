'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface ProgressData {
  id: string;
  level: string;
  avgSpeed: number;
  avgAccuracy: number;
  sessionsCompleted: number;
}

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const [progressLog, setProgressLog] = useState<ProgressData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/progress');
        setProgressLog(res.data.data || []);
      } catch (err: any) {
        toast.error('Failed to load profile analytics.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <main className="flex-1 flex justify-center items-center">
         <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
      </main>
    );
  }

  // Aggregate stats
  const totalSessions = progressLog.reduce((acc, curr) => acc + curr.sessionsCompleted, 0);
  const globalWpm = totalSessions > 0 
      ? Math.round(progressLog.reduce((acc, curr) => acc + (curr.avgSpeed * curr.sessionsCompleted), 0) / totalSessions) 
      : 0;
  const globalAccuracy = totalSessions > 0 
      ? Math.round(progressLog.reduce((acc, curr) => acc + (curr.avgAccuracy * curr.sessionsCompleted), 0) / totalSessions) 
      : 0;

  // Assuming an average of 400 words per session (based on random Flesch content)
  const estimatedWordsRead = totalSessions * 400;

  return (
    <main className="flex-1 p-8 md:p-16 lg:p-24 max-w-7xl mx-auto w-full space-y-24">
      {/* Profile Header */}
      <section className="flex flex-col md:flex-row items-start md:items-end gap-8">
        <div className="w-40 h-40 bg-surface-container-low overflow-hidden shrink-0 relative group">
          <img 
            alt="User avatar" 
            className="w-full h-full object-cover mix-blend-luminosity opacity-90 transition-opacity duration-300 group-hover:opacity-100" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDfC5qc6u95UwAzljjKKxhgWpBIsfm7_zjc7vgCiNucQHqfjWl6NnzO3vngLHJrsqrI5qqXrUVXgnG4AX2XHU0BcTGsxbVMZIQwuTVdoo6YnnZVOHvmd4T7QYhbZNVkRJo9kZBJXz-UMaUhiIYJlIxHxwWthASeGZA64iYjlBofgS9o8T4wOIKoXxIuESceIM9OkaPGskVIkNZ8BwgzjhFVnp02qe8MnHd8O4EN0S3xJBsiIQ8XlqQUapfbvd6etDYu2vr9kk1D8xZM"
          />
          <div className="absolute inset-0 border border-outline-variant opacity-15 pointer-events-none"></div>
        </div>
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-5xl md:text-7xl text-on-surface leading-none tracking-tight capitalize">{user?.name || 'Reader'}</h1>
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-label text-sm text-primary tracking-widest uppercase bg-surface-container-low px-3 py-1">
              Tier: {user?.role === 'ADMIN' ? 'Admin' : 'Reader'}
            </span>
            <span className="font-label text-sm text-on-surface-variant tracking-widest uppercase">
              {globalWpm > 400 ? 'Expert Chronometer' : 'Apprentice'}
            </span>
            <span className="w-1 h-1 bg-outline-variant"></span>
            <span className="font-label text-sm text-on-surface-variant tracking-widest uppercase truncate max-w-[200px]">
              ID: {user?.id}
            </span>
          </div>
        </div>
      </section>

      {/* Summary Stats (Bento Grid) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Total Words */}
        <div className="bg-surface-container-low p-10 flex flex-col justify-between min-h-[200px] border border-outline-variant/15 hover:bg-surface-container-high transition-colors duration-150">
          <span className="font-label text-xs text-on-surface-variant tracking-widest uppercase mb-8">Total Words Absorbed</span>
          <div className="font-headline text-5xl lg:text-6xl text-on-surface">{estimatedWordsRead.toLocaleString()}</div>
        </div>
        
        {/* Current Streak */}
        <div className="bg-surface-container-low p-10 flex flex-col justify-between min-h-[200px] relative overflow-hidden border border-outline-variant/15">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-surface-tint opacity-5 blur-[40px] pointer-events-none"></div>
          <span className="font-label text-xs text-primary tracking-widest uppercase mb-8">Estimated Flow</span>
          <div className="flex items-baseline gap-3">
            <span className="font-headline text-5xl lg:text-6xl text-primary">{totalSessions > 0 ? 'Active' : 'Dormant'}</span>
          </div>
        </div>

        {/* Avg WPM */}
        <div className="bg-surface-container-low p-10 flex flex-col justify-between min-h-[200px] border border-outline-variant/15 hover:bg-surface-container-high transition-colors duration-150">
          <span className="font-label text-xs text-on-surface-variant tracking-widest uppercase mb-8">Average Pace</span>
          <div className="flex items-baseline gap-3">
            <span className="font-headline text-5xl lg:text-6xl text-on-surface">{globalWpm}</span>
            <span className="font-label text-sm text-on-surface-variant uppercase tracking-widest">WPM</span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Reading Goals */}
        <section className="space-y-10">
          <h2 className="font-headline text-3xl text-on-surface">Current Directives</h2>
          <div className="space-y-8">
            {/* Goal 1 */}
            <div className="group">
              <div className="flex justify-between items-end mb-3">
                <span className="font-label text-sm text-on-surface uppercase tracking-widest">Global Reading Experience</span>
                <span className="font-label text-xs text-on-surface-variant font-mono">{totalSessions} / 50</span>
              </div>
              <div className="h-1 w-full bg-surface-container-high">
                <div className="h-full bg-primary transition-all duration-500 group-hover:bg-primary-dim" style={{ width: `${Math.min((totalSessions / 50) * 100, 100)}%` }}></div>
              </div>
            </div>
            
            {/* Goal 2 */}
            <div className="group">
              <div className="flex justify-between items-end mb-3">
                <span className="font-label text-sm text-on-surface uppercase tracking-widest">Velocity Threshold</span>
                <span className="font-label text-xs text-on-surface-variant font-mono">{globalWpm} / 400</span>
              </div>
              <div className="h-1 w-full bg-surface-container-high">
                <div className="h-full bg-on-surface transition-all duration-500 group-hover:bg-on-surface-variant" style={{ width: `${Math.min((globalWpm / 400) * 100, 100)}%` }}></div>
              </div>
            </div>

            {/* Goal 3 */}
            <div className="group">
              <div className="flex justify-between items-end mb-3">
                <span className="font-label text-sm text-on-surface uppercase tracking-widest">Lifetime Comprehension</span>
                <span className="font-label text-xs text-on-surface-variant font-mono">{globalAccuracy}%</span>
              </div>
              <div className="h-1 w-full bg-surface-container-high">
                <div className="h-full bg-primary transition-all duration-500 group-hover:bg-primary-dim" style={{ width: `${globalAccuracy}%` }}></div>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Achievements */}
        <section className="space-y-10">
          <div className="flex justify-between items-end">
            <h2 className="font-headline text-3xl text-on-surface">Archived Milestones</h2>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {/* Achievement Card 1 */}
            <div className={`bg-surface-container-low p-6 flex flex-col items-center text-center group hover:bg-surface-container-high transition-colors duration-150 border border-outline-variant/15 relative overflow-hidden ${totalSessions >= 1 ? '' : 'opacity-40 grayscale select-none'}`}>
              {totalSessions >= 1 && <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity blur-[20px]"></div>}
              <div className="w-12 h-12 mb-4 text-primary flex items-center justify-center relative z-10">
                <span className="material-symbols-outlined text-[2rem]" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
              </div>
              <span className="font-label text-xs text-on-surface uppercase tracking-widest mb-1 relative z-10">Initiate</span>
              <span className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest relative z-10">Completed 1 Session</span>
            </div>

            {/* Achievement Card 2 */}
            <div className={`bg-surface-container-low p-6 flex flex-col items-center text-center group hover:bg-surface-container-high transition-colors duration-150 border border-outline-variant/15 ${totalSessions >= 10 ? '' : 'opacity-40 grayscale select-none'}`}>
              <div className="w-12 h-12 mb-4 text-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[2rem]">menu_book</span>
              </div>
              <span className="font-label text-xs text-on-surface uppercase tracking-widest mb-1">Voracious</span>
              <span className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest">10 Sessions Logged</span>
            </div>

            {/* Achievement Card 3 */}
            <div className={`bg-surface-container-low p-6 flex flex-col items-center text-center group hover:bg-surface-container-high transition-colors duration-150 border border-outline-variant/15 ${globalWpm >= 300 ? '' : 'opacity-40 grayscale select-none'}`}>
              <div className="w-12 h-12 mb-4 text-on-surface flex items-center justify-center">
                <span className="material-symbols-outlined text-[2rem]">speed</span>
              </div>
              <span className="font-label text-xs text-on-surface uppercase tracking-widest mb-1">Velocity</span>
              <span className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest">300 WPM Avg Base</span>
            </div>
            
             {/* Achievement Card 4 */}
             <div className={`bg-surface-container-low p-6 flex flex-col items-center text-center group hover:bg-surface-container-high transition-colors duration-150 border border-outline-variant/15 ${globalAccuracy >= 95 ? '' : 'opacity-40 grayscale select-none'}`}>
              <div className="w-12 h-12 mb-4 text-primary flex items-center justify-center relative z-10">
                <span className="material-symbols-outlined text-[2rem]" style={{ fontVariationSettings: "'FILL' 1" }}>diamond</span>
              </div>
              <span className="font-label text-xs text-on-surface uppercase tracking-widest mb-1">Flawless</span>
              <span className="font-label text-[10px] text-on-surface-variant uppercase tracking-widest">95%+ Comprehension</span>
            </div>
          </div>
        </section>
      </div>

      {/* Danger Zone */}
      <section className="mt-24 pt-16 border-t border-surface-container-high">
        <button 
          onClick={() => logout()}
          className="font-label text-xs text-error uppercase tracking-widest hover:text-error-dim transition-colors flex items-center gap-2 px-4 py-2 border border-error/20 hover:border-error/50 rounded-md"
        >
          <span className="material-symbols-outlined text-sm">logout</span>
          Terminate Session
        </button>
      </section>
    </main>
  );
}
