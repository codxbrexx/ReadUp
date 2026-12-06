'use client';

import type { BookProgress } from '@readup/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Check, CheckCircle2, Eye, History } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { PageHeader, Panel } from '@/components/ui/data';
import { PageSpinner } from '@/components/ui/feedback';
import { useIdentity } from '@/features/auth/auth-store';
import { api, queryKeys } from '@/lib/api';
import { cn } from '@/lib/utils';
import { getAvailableRecaps, GRADED_BOOKS, type GradedBook } from './books-data';

const LOCAL_BOOK_PREFIX = 'readup:book:v1:';

function loadLocalBookProgress(bookId: string): BookProgress | null {
  try {
    const raw = window.localStorage.getItem(`${LOCAL_BOOK_PREFIX}${bookId}`);
    return raw ? (JSON.parse(raw) as BookProgress) : null;
  } catch {
    return null;
  }
}

function saveLocalBookProgress(progress: BookProgress) {
  try {
    window.localStorage.setItem(`${LOCAL_BOOK_PREFIX}${progress.bookId}`, JSON.stringify(progress));
  } catch {
    // Storage unavailable
  }
}

/**
 * Reconciles server and local fallback records using `updatedAt` and preserves
 * higher confirmed watermarks on matching book versions.
 */
function reconcileProgress(
  book: GradedBook,
  server: BookProgress | undefined,
  local: BookProgress | null,
): BookProgress | null {
  const validServer = server && server.version === book.version ? server : undefined;
  const validLocal = local && local.version === book.version ? local : null;
  if (!validServer) return validLocal;
  if (!validLocal) return validServer;

  const serverTime = Date.parse(validServer.updatedAt);
  const localTime = Date.parse(validLocal.updatedAt);
  const newer = localTime > serverTime ? validLocal : validServer;

  return {
    ...newer,
    furthestConfirmedChapterIndex: Math.max(
      validServer.furthestConfirmedChapterIndex,
      validLocal.furthestConfirmedChapterIndex,
    ),
    completedAt: validServer.completedAt ?? validLocal.completedAt,
  };
}

function BookReader({
  book,
  initialProgress,
  onSaved,
  onBack,
}: {
  book: GradedBook;
  initialProgress: BookProgress | null;
  onSaved: (p: BookProgress) => void;
  onBack: () => void;
}) {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const queryClient = useQueryClient();

  const [chapterIdx, setChapterIdx] = useState(initialProgress?.activeChapterIndex ?? 0);
  const [paragraphIdx, setParagraphIdx] = useState(initialProgress?.activeParagraphIndex ?? 0);
  const [confirmedIdx, setConfirmedIdx] = useState(
    initialProgress?.furthestConfirmedChapterIndex ?? -1,
  );
  const [completedAt, setCompletedAt] = useState<string | null>(
    initialProgress?.completedAt ?? null,
  );
  const [showRecap, setShowRecap] = useState(false);

  // Track monotonically increasing save sequence & pending confirmation to prevent stale overwrites.
  const latestSeqRef = useRef(0);
  const saveChainRef = useRef<Promise<unknown>>(Promise.resolve());
  const stateRef = useRef({
    confirmedIdx: initialProgress?.furthestConfirmedChapterIndex ?? -1,
    completedAt: initialProgress?.completedAt ?? null,
    pendingConfirmChapter: null as number | null,
  });

  const chapter = book.chapters[chapterIdx] ?? book.chapters[0]!;
  const recaps = getAvailableRecaps(book, confirmedIdx);
  const isPeekingAhead = chapterIdx > confirmedIdx + 1;

  const saveMutation = useMutation({
    mutationFn: async (opts: {
      nextChapter: number;
      nextParagraph: number;
      confirmChapter?: boolean;
      markFinished?: boolean;
      seq: number;
    }) => {
      const nextConfirmed = Math.max(
        stateRef.current.confirmedIdx,
        opts.confirmChapter ? opts.nextChapter : -1,
      );
      if (opts.confirmChapter && nextConfirmed > stateRef.current.confirmedIdx) {
        stateRef.current.confirmedIdx = nextConfirmed;
        stateRef.current.pendingConfirmChapter = Math.max(
          stateRef.current.pendingConfirmChapter ?? -1,
          nextConfirmed,
        );
      }
      if (opts.markFinished && !stateRef.current.completedAt) {
        stateRef.current.completedAt = new Date().toISOString();
      }

      const localRecord: BookProgress = {
        bookId: book.id,
        version: book.version,
        activeChapterIndex: opts.nextChapter,
        activeParagraphIndex: opts.nextParagraph,
        furthestConfirmedChapterIndex: stateRef.current.confirmedIdx,
        completedAt: stateRef.current.completedAt,
        updatedAt: new Date().toISOString(),
      };
      saveLocalBookProgress(localRecord);
      setConfirmedIdx(localRecord.furthestConfirmedChapterIndex);
      setCompletedAt(localRecord.completedAt);
      onSaved(localRecord);

      if (!identityReady) return { saved: localRecord, seq: opts.seq };

      const task = saveChainRef.current.then(async (): Promise<BookProgress> => {
        try {
          // If an earlier offline confirmation hasn't reached the server yet, replay it first.
          const pendingConfirm = stateRef.current.pendingConfirmChapter;
          if (pendingConfirm !== null && (!opts.confirmChapter || pendingConfirm > opts.nextChapter)) {
            await api.books.saveProgress(book.id, {
              version: book.version,
              activeChapterIndex: pendingConfirm,
              activeParagraphIndex: 0,
              confirmChapter: true,
              markFinished: Boolean(stateRef.current.completedAt),
            });
          }
          const remote = await api.books.saveProgress(book.id, {
            version: book.version,
            activeChapterIndex: opts.nextChapter,
            activeParagraphIndex: opts.nextParagraph,
            confirmChapter: opts.confirmChapter,
            markFinished: opts.markFinished,
          });
          if (remote.furthestConfirmedChapterIndex >= stateRef.current.confirmedIdx) {
            stateRef.current.pendingConfirmChapter = null;
          }
          return {
            ...remote,
            furthestConfirmedChapterIndex: Math.max(
              remote.furthestConfirmedChapterIndex,
              stateRef.current.confirmedIdx,
            ),
            completedAt: remote.completedAt ?? stateRef.current.completedAt,
          };
        } catch {
          return localRecord;
        }
      });
      saveChainRef.current = task.catch(() => localRecord);
      const saved = await task;
      return { saved, seq: opts.seq };
    },
    onSuccess: ({ saved, seq }) => {
      if (seq < latestSeqRef.current) return;
      stateRef.current.confirmedIdx = Math.max(
        stateRef.current.confirmedIdx,
        saved.furthestConfirmedChapterIndex,
      );
      stateRef.current.completedAt = saved.completedAt ?? stateRef.current.completedAt;
      setConfirmedIdx(stateRef.current.confirmedIdx);
      setCompletedAt(stateRef.current.completedAt);
      saveLocalBookProgress({
        ...saved,
        furthestConfirmedChapterIndex: stateRef.current.confirmedIdx,
        completedAt: stateRef.current.completedAt,
      });
      onSaved({
        ...saved,
        furthestConfirmedChapterIndex: stateRef.current.confirmedIdx,
        completedAt: stateRef.current.completedAt,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.booksProgress });
    },
  });

  const enqueueSave = (
    opts: { nextChapter: number; nextParagraph: number; confirmChapter?: boolean; markFinished?: boolean },
    onSuccessToast?: () => void,
  ) => {
    latestSeqRef.current += 1;
    const seq = latestSeqRef.current;
    saveMutation.mutate(
      { ...opts, seq },
      onSuccessToast ? { onSuccess: onSuccessToast } : undefined,
    );
  };

  const switchChapter = (idx: number) => {
    setChapterIdx(idx);
    setParagraphIdx(0);
    // Peeking ahead updates activeChapterIndex ONLY (confirmChapter: false)
    enqueueSave({ nextChapter: idx, nextParagraph: 0, confirmChapter: false });
  };

  const confirmChapter = () => {
    enqueueSave(
      { nextChapter: chapterIdx, nextParagraph: chapter.paragraphs.length - 1, confirmChapter: true },
      () => {
        toast.success(`${chapter.title} confirmed complete. Recap unlocked.`);
      },
    );
  };

  const markFinished = () => {
    enqueueSave(
      {
        nextChapter: chapterIdx,
        nextParagraph: chapter.paragraphs.length - 1,
        confirmChapter: true,
        markFinished: true,
      },
      () => {
        toast.success(`Marked “${book.title}” finished!`);
      },
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="size-4" aria-hidden />
          All books
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowRecap((v) => !v)}>
            <History className="size-4" aria-hidden />
            Spoiler-safe recap ({recaps.length})
          </Button>
          {completedAt && (
            <span className="inline-flex items-center gap-1 text-xs text-success">
              <CheckCircle2 className="size-4" aria-hidden />
              Book finished
            </span>
          )}
        </div>
      </div>

      {/* Table of contents */}
      <Panel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="label text-primary">{book.band} · {book.author}</span>
            <h2 className="mt-1 font-serif text-3xl text-ink">{book.title}</h2>
          </div>
          <span className="label">
            Confirmed through Chapter {confirmedIdx >= 0 ? confirmedIdx + 1 : 0} of {book.chapters.length}
          </span>
        </div>

        <nav aria-label="Chapters" className="flex flex-wrap gap-2">
          {book.chapters.map((ch, idx) => {
            const isCurrent = idx === chapterIdx;
            const isConfirmed = idx <= confirmedIdx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => switchChapter(idx)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 text-xs font-medium transition-colors',
                  isCurrent
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-mid text-ink-muted hover:bg-surface-high hover:text-ink',
                )}
              >
                {isConfirmed && <Check className="size-3.5" aria-hidden />}
                <span>Ch. {idx + 1}</span>
              </button>
            );
          })}
        </nav>

        {isPeekingAhead && (
          <p role="status" className="flex items-center gap-2 bg-surface-mid px-4 py-2 text-xs text-primary">
            <Eye className="size-4 shrink-0" aria-hidden />
            Peeking ahead: your confirmed completion stays at Chapter {confirmedIdx >= 0 ? confirmedIdx + 1 : 0}, so
            later recaps remain hidden.
          </p>
        )}
      </Panel>

      {showRecap && (
        <Panel className="space-y-3 bg-surface-mid">
          <span className="label text-primary">Spoiler-safe story recap (up to confirmed progress)</span>
          {recaps.length === 0 ? (
            <p className="text-sm text-ink-muted">
              Confirm finishing Chapter 1 to unlock your first spoiler-safe recap.
            </p>
          ) : (
            <ul className="space-y-2 text-sm text-ink">
              {recaps.map((r) => (
                <li key={r.id}>{r.recapAfterChapter}</li>
              ))}
            </ul>
          )}
        </Panel>
      )}

      {/* Chapter text with keyboard-accessible paragraph anchor */}
      <Panel className="space-y-6">
        <h3 className="font-serif text-2xl text-ink">{chapter.title}</h3>
        <div className="space-y-4">
          {chapter.paragraphs.map((para, pIdx) => {
            const isAnchor = pIdx === paragraphIdx;
            return (
              <button
                key={pIdx}
                type="button"
                aria-pressed={isAnchor}
                className={cn(
                  'block w-full cursor-pointer p-4 text-left transition-colors',
                  isAnchor ? 'bg-surface-high shadow-[inset_2px_0_0_var(--color-primary)]' : 'hover:bg-surface-mid',
                )}
                onClick={() => {
                  setParagraphIdx(pIdx);
                  enqueueSave({ nextChapter: chapterIdx, nextParagraph: pIdx });
                }}
              >
                <span className="block font-serif text-xl leading-relaxed text-ink">{para}</span>
                {isAnchor && (
                  <span className="mt-2 block text-xs text-primary">Saved place (paragraph {pIdx + 1})</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-high pt-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              enqueueSave(
                { nextChapter: chapterIdx, nextParagraph: paragraphIdx },
                () => toast.success(`Saved place at ${chapter.title}, paragraph ${paragraphIdx + 1}.`),
              )
            }
          >
            Save reading place
          </Button>

          <div className="flex flex-wrap gap-2">
            {chapterIdx > confirmedIdx && (
              <Button size="sm" onClick={confirmChapter} loading={saveMutation.isPending}>
                <Check className="size-4" aria-hidden />
                Confirm Chapter {chapterIdx + 1} finished
              </Button>
            )}
            {chapterIdx === book.chapters.length - 1 && !completedAt && (
              <Button size="sm" variant="primary" onClick={markFinished} loading={saveMutation.isPending}>
                Mark book finished
              </Button>
            )}
          </div>
        </div>
      </Panel>
    </div>
  );
}

export function BooksScreen() {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const serverProgress = useQuery({
    queryKey: queryKeys.booksProgress,
    queryFn: api.books.listProgress,
    enabled: identityReady,
    staleTime: 30_000,
  });

  const [localCache, setLocalCache] = useState<Record<string, BookProgress>>({});
  const [openBook, setOpenBook] = useState<GradedBook | null>(null);

  if (identityReady && serverProgress.isPending) {
    return <PageSpinner label="Loading reading progress" />;
  }

  const getProgress = (book: GradedBook): BookProgress | null => {
    const cached = localCache[book.id];
    const fromServer = serverProgress.data?.find((p) => p.bookId === book.id);
    const local = cached ?? loadLocalBookProgress(book.id);
    return reconcileProgress(book, fromServer, local);
  };

  if (openBook) {
    return (
      <BookReader
        key={openBook.id}
        book={openBook}
        initialProgress={getProgress(openBook)}
        onSaved={(p) => setLocalCache((prev) => ({ ...prev, [p.bookId]: p }))}
        onBack={() => setOpenBook(null)}
      />
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Chapter Books"
        title="Long-form reading continuity"
        description="Read multi-chapter serials over days or weeks. Your active spot and confirmed chapter progress stay separate so peeking ahead never spoils the story."
      />

      <div className="grid gap-px bg-surface-mid lg:grid-cols-2">
        {GRADED_BOOKS.map((book) => {
          const prog = getProgress(book);
          const confirmed = prog?.furthestConfirmedChapterIndex ?? -1;
          return (
            <Panel key={book.id} className="flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="label text-primary">{book.band}</span>
                  <span className="text-xs text-ink-subtle">
                    {book.chapters.length} chapters
                  </span>
                </div>
                <h2 className="font-serif text-3xl text-ink">{book.title}</h2>
                <p className="text-sm leading-relaxed text-ink-muted">{book.summary}</p>
                {prog && (
                  <p className="text-xs text-primary">
                    Active: Chapter {prog.activeChapterIndex + 1} · Confirmed:{' '}
                    {confirmed >= 0 ? `Chapter ${confirmed + 1}` : 'None yet'}
                    {prog.completedAt ? ' · Finished' : ''}
                  </p>
                )}
              </div>
              <div>
                <Button onClick={() => setOpenBook(book)}>
                  <BookOpen className="size-4" aria-hidden />
                  {prog ? `Resume Chapter ${prog.activeChapterIndex + 1}` : 'Start Chapter 1'}
                </Button>
              </div>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
