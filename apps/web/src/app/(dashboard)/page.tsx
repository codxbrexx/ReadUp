'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface Passage {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  readingLevel: string;
}

export default function DashboardPage() {
  const [passages, setPassages] = useState<Passage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPassages = async () => {
      try {
        const res = await api.get('/passages');
        setPassages(res.data.data);
      } catch (err: any) {
        toast.error('Failed to load passages.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPassages();
  }, []);

  return (
    <div className="py-24 px-6 bg-surface-container-lowest flex-grow">
      <div className="max-w-7xl mx-auto space-y-16">
        
        <div className="text-center space-y-4">
          <h2 className="text-3xl md:text-5xl font-headline text-on-surface">The Architecture of Fluency</h2>
          <p className="text-on-surface-variant font-body max-w-xl mx-auto text-lg">Systematic tools designed to isolate and improve specific reading mechanics.</p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex justify-center flex-col items-center gap-4 py-20 text-primary">
             <span className="material-symbols-outlined text-4xl animate-spin">progress_activity</span>
             <p className="font-label text-sm uppercase tracking-widest">Loading Library...</p>
          </div>
        )}

        {/* Passages Bento Grid */}
        {!isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {passages.map((passage) => (
              <div key={passage.id} className="bg-surface-container-low p-10 flex flex-col relative group overflow-hidden border border-transparent hover:border-primary/20 transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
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
                     <span className="font-label text-xs text-on-surface-variant/50 uppercase tracking-widest">{passage.wordCount} Words</span>
                     <Link href={`/practice/${passage.id}`}>
                       <button className="text-primary font-label text-xs uppercase tracking-widest font-bold hover:text-primary-dim transition-colors flex items-center gap-2 group-hover:translate-x-1 duration-200">
                         Start Practice <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                       </button>
                     </Link>
                  </div>
                </div>
              </div>
            ))}

            {passages.length === 0 && !isLoading && (
              <div className="col-span-full text-center py-20">
                <p className="text-on-surface-variant font-label text-sm uppercase tracking-widest">No available practices at this level.</p>
              </div>
            )}
          </div>
        )}
        
      </div>
    </div>
  );
}
