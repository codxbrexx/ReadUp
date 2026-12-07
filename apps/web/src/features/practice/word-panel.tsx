'use client';

import type { GlossaryEntry } from '@readup/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BookmarkCheck, BookmarkPlus, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { api, queryKeys } from '@/lib/api';
import { errorMessage } from '@/lib/api-client';

/** Non-modal definition drawer: reading continues underneath and Esc closes it. */
export function WordPanel({
  entry,
  passageId,
  onClose,
}: {
  entry: GlossaryEntry;
  passageId: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const queryClient = useQueryClient();
  const [savedWord, setSavedWord] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: () => api.saveWord(entry.word, passageId),
    onSuccess: (saved) => {
      setSavedWord(saved.word);
      toast.success(`“${saved.word}” saved and ready for review.`);
      void queryClient.invalidateQueries({ queryKey: queryKeys.savedWords });
      void queryClient.invalidateQueries({ queryKey: queryKeys.reviewQueue });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const saved = savedWord === entry.word;

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      className="ambient-glow fixed inset-x-4 bottom-28 z-30 mx-auto max-w-2xl rounded-2xl bg-surface-low/95 p-6 backdrop-blur-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="font-serif text-3xl text-ink">
            {entry.word}
          </h2>
          <span className="label text-primary">{entry.partOfSpeech}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close definition">
          <X className="size-4" aria-hidden />
        </Button>
      </div>
      <p className="mt-4 text-base leading-relaxed text-ink">{entry.meaning}</p>
      <p className="mt-2 font-serif text-lg italic text-ink-muted">“{entry.example}”</p>
      <div className="mt-5">
        <Button size="sm" variant={saved ? 'secondary' : 'primary'} loading={save.isPending} disabled={saved} onClick={() => save.mutate()}>
          {saved ? <BookmarkCheck className="size-4" aria-hidden /> : <BookmarkPlus className="size-4" aria-hidden />}
          {saved ? 'Saved' : 'Save to vocabulary'}
        </Button>
      </div>
    </aside>
  );
}
