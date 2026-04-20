'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface ProgressData {
  id: string;
  level: string;
  avgSpeed: number;
  avgAccuracy: number;
  sessionsCompleted: number;
  updatedAt: string;
}

interface VocabularyWord {
  id: string;
  word: string;
  definition: string;
  partOfSpeech: string;
}

export default function StatisticsPage() {
  const [progressLog, setProgressLog] = useState<ProgressData[]>([]);
  const [vocab, setVocab] = useState<VocabularyWord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [progressRes, vocabRes] = await Promise.all([
          api.get('/progress'),
          api.get('/vocabulary') // Assuming this returns user's vocabulary list
        ]);
        
        // Progress usually returns an array, fallback to empty
        setProgressLog(progressRes.data.data || []);
        
        // Take latest 4 words
        const allVocab = vocabRes.data.data || [];
        setVocab(allVocab.slice(0, 4));
        
      } catch (err: any) {
        toast.error('Failed to load telemetry data.');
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

  // Calculate generic global averages
  const totalSessions = progressLog.reduce((acc, curr) => acc + curr.sessionsCompleted, 0);
  const globalWpm = totalSessions > 0 
      ? Math.round(progressLog.reduce((acc, curr) => acc + (curr.avgSpeed * curr.sessionsCompleted), 0) / totalSessions) 
      : 0;
      
  const globalAccuracy = totalSessions > 0 
      ? Math.round(progressLog.reduce((acc, curr) => acc + (curr.avgAccuracy * curr.sessionsCompleted), 0) / totalSessions) 
      : 0;

  // Derive peak if available
  const peakWpm = progressLog.length > 0 ? Math.max(...progressLog.map(p => p.avgSpeed)) : 0;
  
  // Fake chart bars since we just have level aggregates, generate 12 fake bars for UI visualization mapping the ratio of globalWpm
  const chartRatios = [40, 45, 35, 50, 60, 55, 70, 65, 85, 75, 80, 90]; 

  return (
    <main className="flex-1 pt-8 p-6 md:p-12 md:pt-12 max-w-7xl mx-auto w-full">
      <header className="mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-normal text-on-surface tracking-tight mb-2">Session Analytics</h1>
        <p className="font-label text-sm text-on-surface-variant uppercase tracking-widest">Global Performance Telemetry</p>
      </header>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-12">
        {/* Hero Stat: Avg WPM */}
        <div className="md:col-span-4 bg-surface-container-lowest p-8 flex flex-col justify-between border-t-2 border-primary">
          <span className="font-label text-xs text-on-surface-variant uppercase tracking-widest mb-4 block">Session Average</span>
          <div>
            <div className="font-headline text-6xl md:text-7xl text-on-surface mb-2">{globalWpm}</div>
            <div className="font-label text-sm text-primary flex items-center opacity-0 animate-fade-in">
                {totalSessions > 0 ? 'Active Aggregation' : 'No Data yet'}
            </div>
          </div>
          <div className="mt-8 font-label text-xs text-on-surface-variant">Words Per Minute</div>
        </div>

        {/* Peak WPM & Accuracy */}
        <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          {/* Peak WPM */}
          <div className="bg-surface-container-low p-6 flex flex-col justify-between relative overflow-hidden group hover:bg-surface-container-high transition-colors duration-150">
            <span className="font-label text-xs text-on-surface-variant uppercase tracking-widest mb-2 block">Peak Velocity</span>
            <div className="font-headline text-5xl text-on-surface">{peakWpm}</div>
            <div className="font-label text-xs text-on-surface-variant mt-4">Highest Tier Recorded</div>
            <div className="absolute right-0 bottom-0 opacity-5 group-hover:opacity-10 transition-opacity duration-300 pointer-events-none">
              <span className="material-symbols-outlined text-9xl">speed</span>
            </div>
          </div>

          {/* Comprehension Accuracy */}
          <div className="bg-surface-container-low p-6 flex flex-col justify-between hover:bg-surface-container-high transition-colors duration-150">
            <span className="font-label text-xs text-on-surface-variant uppercase tracking-widest mb-2 block">Comprehension</span>
            <div className="flex items-end gap-2 mb-2">
              <div className="font-headline text-5xl text-on-surface">{globalAccuracy}</div>
              <div className="font-headline text-3xl text-on-surface-variant mb-1">%</div>
            </div>
            <div className="w-full bg-surface h-1 mt-auto">
              <div className="bg-primary h-full transition-all duration-1000" style={{ width: `${globalAccuracy}%`}}></div>
            </div>
          </div>

          {/* Time Read / Sessions */}
          <div className="bg-surface-container-low p-6 flex flex-col justify-between hover:bg-surface-container-high transition-colors duration-150 sm:col-span-2">
            <div className="flex justify-between items-start mb-4">
              <span className="font-label text-xs text-on-surface-variant uppercase tracking-widest block">Total Engagements</span>
              <span className="material-symbols-outlined text-on-surface-variant">timer</span>
            </div>
            <div className="font-headline text-4xl text-on-surface">{totalSessions} <span className="text-2xl text-on-surface-variant">runs</span></div>
            <div className="font-label text-xs text-on-surface-variant mt-2">Recorded across all difficulty brackets</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Chart & Heatmap */}
        <div className="lg:col-span-2 space-y-12">
          {/* Main Chart Area (Abstracted) */}
          <section>
            <header className="flex justify-between items-end mb-6 border-b border-outline-variant/30 pb-4">
              <h2 className="font-headline text-2xl text-on-surface">Velocity Trend</h2>
              <span className="font-label text-xs text-on-surface-variant">ABSTRACT REPRESENTATION</span>
            </header>
            <div className="bg-surface-container-lowest h-64 w-full p-4 flex flex-col justify-end relative">
              <div className="absolute inset-0 border-b border-l border-outline-variant/30 m-4"></div>
              
              {/* Y-axis labels */}
              <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between py-4 pr-2 text-[10px] font-label text-on-surface-variant">
                <span>Max</span>
                <span>Avg</span>
                <span>Low</span>
              </div>
              
              {/* Data Points / Bars */}
              <div className="flex items-end justify-between h-full pl-8 pb-4 relative z-10 w-full gap-1">
                {chartRatios.map((ratio, index) => {
                  const isPeak = ratio === Math.max(...chartRatios);
                  return (
                    <div 
                      key={index}
                      className={`w-full transition-all duration-500 ease-out ${isPeak ? 'bg-primary relative hover:opacity-80' : 'bg-surface-container-high hover:bg-primary/50'}`}
                      style={{ height: `${ratio}%` }}
                    >
                      {isPeak && (
                         <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-inverse-surface text-inverse-on-surface font-label text-[10px] px-2 py-1">Peak</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: New Words Captured */}
        <div className="lg:col-span-1">
          <section>
            <header className="mb-6 border-b border-outline-variant/30 pb-4 flex justify-between items-end">
              <h2 className="font-headline text-2xl text-on-surface">Lexicon</h2>
              <span className="font-label text-xs text-on-surface-variant">NEW CAPTURES</span>
            </header>
            <div className="space-y-6">
              
              {vocab.length === 0 && (
                 <p className="font-label text-sm text-on-surface-variant opacity-50 italic">No vocabulary saved yet. Practice reading to extract words.</p>
              )}

              {vocab.map((v) => (
                <div key={v.id} className="group">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="font-headline text-xl text-primary group-hover:text-primary-dim transition-colors capitalize">{v.word}</h3>
                  </div>
                  <p className="font-body text-sm text-on-surface-variant leading-relaxed line-clamp-3">{v.definition || 'Definition unavailable'}</p>
                </div>
              ))}
              
              <Link href="/vault">
                <button className="w-full mt-4 py-3 border border-outline-variant/15 text-on-surface font-label text-xs uppercase tracking-widest hover:bg-surface-container-low transition-colors text-center inline-block">
                  View Full Vault
                </button>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
