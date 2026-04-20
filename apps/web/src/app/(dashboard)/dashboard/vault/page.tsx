'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { toast } from 'sonner';

interface VocabularyWord {
  id: string;
  word: string;
  definition: string;
  partOfSpeech?: string;
  createdAt: string;
}

export default function VaultPage() {
  const [vocab, setVocab] = useState<VocabularyWord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchVocab = async () => {
      try {
        const res = await api.get('/vocabulary');
        setVocab(res.data.data || []);
      } catch (err: any) {
        toast.error('Failed to load Vault data.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchVocab();
  }, []);

  if (isLoading) {
    return (
      <main className="flex-1 flex justify-center items-center">
         <span className="material-symbols-outlined animate-spin text-4xl text-primary">progress_activity</span>
      </main>
    );
  }

  return (
    <main className="flex-1 pt-8 p-6 md:p-12 md:pt-12 max-w-7xl mx-auto w-full">
      <header className="mb-12 border-b border-surface-container-low pb-8">
        <h1 className="font-headline text-4xl md:text-5xl font-normal text-on-surface tracking-tight mb-2">Lexicon Vault</h1>
        <p className="font-label text-sm text-on-surface-variant uppercase tracking-widest flex justify-between items-center">
          <span>Personal Dictionary</span>
          <span className="bg-surface-container-high px-3 py-1 rounded text-primary">{vocab.length} Words Saved</span>
        </p>
      </header>

      {vocab.length === 0 ? (
         <div className="flex flex-col items-center justify-center py-32 text-on-surface-variant opacity-60">
            <span className="material-symbols-outlined text-6xl mb-4">vpn_key_off</span>
            <p className="font-headline text-2xl">Vault is Empty</p>
            <p className="font-label uppercase text-xs tracking-widest mt-2">Complete practice sessions to capture words.</p>
         </div>
      ) : (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {vocab.map((v) => (
               <div key={v.id} className="bg-surface-container-low p-8 border border-outline-variant/15 flex flex-col relative group">
                  <div className="absolute top-0 left-0 w-full h-1 bg-surface-container-lowest group-hover:bg-primary transition-colors duration-300"></div>
                  
                  <div className="flex justify-between items-start mb-4">
                     <h3 className="font-headline text-3xl text-primary capitalize">{v.word}</h3>
                     <span className="material-symbols-outlined text-outline-variant/50 group-hover:text-primary transition-colors">bookmark</span>
                  </div>
                  
                  <div className="bg-surface p-4 border border-outline-variant/10 text-on-surface-variant font-body leading-relaxed mb-4 text-lg">
                     {v.definition || 'Definition unavailable'}
                  </div>
                  
                  <div className="mt-auto flex justify-between items-center pt-4 opacity-50 font-label text-[10px] uppercase tracking-widest">
                     <span>{new Date(v.createdAt).toLocaleDateString()}</span>
                  </div>
               </div>
            ))}
         </div>
      )}
    </main>
  );
}
