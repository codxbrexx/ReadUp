'use client';

import { countWords } from '@readup/reading-engine';
import { useQuery } from '@tanstack/react-query';
import { Bookmark, BookmarkCheck, MessageSquarePlus, Square, Trash2, Volume2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { type FormEvent, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { PageHeader, Panel } from '@/components/ui/data';
import { ErrorState, Spinner } from '@/components/ui/feedback';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import {
  FONT_FAMILY_CLASSES,
  FONT_SIZE_CLASSES,
  LINE_SPACING_CLASSES,
  useReaderPreferences,
  type FontSize,
} from '@/features/practice/reader-preferences';
import { api, queryKeys } from '@/lib/api';
import { cn } from '@/lib/utils';

import { focusHeading } from './focus-heading';

const MAX_LENGTH = 50000;
const SAMPLE =
  'A small bird lands on my window. I sit still and watch.\n\nIt picks up a twig and flies to the old tree. A nest is taking shape between two branches.';

type NoteTag = 'evidence' | 'question' | 'new word';

interface ReaderNote {
  id: string;
  paragraphIndex: number;
  tag: NoteTag;
  text: string;
  quote: string;
}

interface AnnotationState {
  bookmarks: number[];
  notes: ReaderNote[];
}

interface SentenceSpan {
  /** Exact substring slice from original paragraph (preserving spacing around sentences). */
  rawSlice: string;
  /** Trimmed sentence text for speech synthesis and note quotes. */
  spokenText: string;
}

/**
 * Splits a paragraph into sentence spans while preserving decimals (e.g. "$3.50.") and exact spacing.
 */
function splitParagraphSentences(paragraph: string): SentenceSpan[] {
  const regex = /\s*[^\s].*?(?:[.!?]+(?=\s|$|["'”’)\]])|$)/g;
  const spans: SentenceSpan[] = [];
  let lastIndex = 0;
  for (const match of paragraph.matchAll(regex)) {
    const rawSlice = match[0];
    if (!rawSlice) continue;
    const spokenText = rawSlice.trim();
    if (spokenText) {
      spans.push({ rawSlice, spokenText });
    }
    lastIndex = (match.index ?? 0) + rawSlice.length;
  }
  if (lastIndex < paragraph.length) {
    const trailing = paragraph.slice(lastIndex);
    if (spans.length > 0) {
      spans[spans.length - 1]!.rawSlice += trailing;
    } else if (trailing.trim()) {
      spans.push({ rawSlice: trailing, spokenText: trailing.trim() });
    }
  }
  return spans.length > 0 ? spans : [{ rawSlice: paragraph, spokenText: paragraph.trim() }];
}

function createUniqueNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `note-${crypto.randomUUID()}`;
  }
  return `note-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function loadSavedAnnotations(sourceKey: string | null): AnnotationState {
  if (!sourceKey) return { bookmarks: [], notes: [] };
  try {
    const raw = window.localStorage.getItem(`readup:notes:v1:${sourceKey}`);
    if (raw) {
      const parsed = JSON.parse(raw) as { bookmarks?: number[]; notes?: ReaderNote[] };
      return {
        bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      };
    }
  } catch {
    // Storage restricted
  }
  return { bookmarks: [], notes: [] };
}

function saveAnnotations(sourceKey: string | null, bookmarks: number[], notes: ReaderNote[]) {
  if (!sourceKey) return;
  try {
    window.localStorage.setItem(`readup:notes:v1:${sourceKey}`, JSON.stringify({ bookmarks, notes }));
  } catch {
    // Ignore when storage is blocked
  }
}

function TextReader({
  title,
  text,
  sourceKey = null,
  privateText = false,
  controlledAnnotations,
  onAnnotationsChange,
}: {
  title: string;
  text: string;
  sourceKey?: string | null;
  privateText?: boolean;
  controlledAnnotations?: AnnotationState;
  onAnnotationsChange?: (next: AnnotationState) => void;
}) {
  const paragraphs = text
    .trim()
    .split(/\r\n|[\n\r]/)
    .map((line) => line.trim())
    .filter(Boolean);
  const [position, setPosition] = useState(() => {
    if (!sourceKey) return 0;
    try {
      const saved = Number(localStorage.getItem(`readup:paragraph:${sourceKey}`));
      return Number.isInteger(saved) && saved >= 0 && saved < paragraphs.length ? saved : 0;
    } catch { return 0; }
  });
  const [focus, setFocus] = useState(position > 0);
  useEffect(() => {
    if (!sourceKey) return;
    try { localStorage.setItem(`readup:paragraph:${sourceKey}`, String(position)); } catch { /* Temporary reading remains available. */ }
  }, [sourceKey, position]);
  const focusRef = useRef(focus);
  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  const pendingScrollTargetRef = useRef<number | null>(null);
  const { fontSize, setFontSize, lineSpacing, fontFamily } = useReaderPreferences();

  // Phase 3.4: Read-aloud sentence tracking
  const [playing, setPlaying] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1);
  const [activeSentence, setActiveSentence] = useState<{ p: number; s: number } | null>(null);
  const [audioStatus, setAudioStatus] = useState<string | null>(null);
  const speechRunRef = useRef(0);

  // Phase 3.5: Paragraph bookmarks & evidence notes (delegated to page state when editing personal text)
  const [localAnnotations, setLocalAnnotations] = useState<AnnotationState>(() => loadSavedAnnotations(sourceKey));
  const annotations = controlledAnnotations ?? localAnnotations;
  const setAnnotations = (updater: (prev: AnnotationState) => AnnotationState) => {
    if (controlledAnnotations && onAnnotationsChange) {
      onAnnotationsChange(updater(controlledAnnotations));
    } else {
      setLocalAnnotations(updater);
    }
  };
  const { bookmarks, notes } = annotations;

  const [noteParagraph, setNoteParagraph] = useState<number | null>(null);
  const [noteTag, setNoteTag] = useState<NoteTag>('evidence');
  const [noteText, setNoteText] = useState('');

  useEffect(() => {
    if (!controlledAnnotations) {
      saveAnnotations(sourceKey, bookmarks, notes);
    }
  }, [controlledAnnotations, sourceKey, bookmarks, notes]);

  // Scroll after committed render when jumping to a previously hidden paragraph in focus mode.
  useEffect(() => {
    if (pendingScrollTargetRef.current === position) {
      const targetIdx = pendingScrollTargetRef.current;
      pendingScrollTargetRef.current = null;
      document.getElementById(`read-para-${targetIdx}`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
    }
  }, [position, focus]);

  useEffect(() => {
    const runRef = speechRunRef;
    return () => {
      runRef.current += 1;
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [sourceKey]);

  const stopSpeech = () => {
    speechRunRef.current += 1;
    setPlaying(false);
    setActiveSentence(null);
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const speakFrom = (pIdx: number, sIdx: number, stopAfterParagraph = false) => {
    if (
      typeof window === 'undefined' ||
      !window.speechSynthesis ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      setAudioStatus('Read-aloud voice is unavailable in this browser. You can still read and add notes silently.');
      return;
    }
    const sentences = splitParagraphSentences(paragraphs[pIdx] ?? '');
    const sentence = sentences[sIdx];
    if (!sentence) {
      if (!stopAfterParagraph && pIdx + 1 < paragraphs.length) {
        if (focusRef.current) setPosition(pIdx + 1);
        speakFrom(pIdx + 1, 0, false);
      } else {
        stopSpeech();
      }
      return;
    }

    const voice = privateText ? window.speechSynthesis.getVoices?.().find(
      (candidate) => candidate.localService && /^en(?:-|$)/i.test(candidate.lang),
    ) : undefined;
    if (privateText && !voice) {
      stopSpeech();
      setAudioStatus('Private text needs an on-device English voice. You can continue reading silently.');
      return;
    }
    const runId = ++speechRunRef.current;
    window.speechSynthesis.cancel();
    setPlaying(true);
    setActiveSentence({ p: pIdx, s: sIdx });
    setAudioStatus(null);

    const utterance = new SpeechSynthesisUtterance(sentence.spokenText);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? 'en-US';
    utterance.rate = speechRate;
    utterance.onend = () => {
      if (speechRunRef.current !== runId) return;
      speakFrom(pIdx, sIdx + 1, stopAfterParagraph);
    };
    utterance.onerror = () => {
      if (speechRunRef.current !== runId) return;
      setPlaying(false);
      setActiveSentence(null);
      setAudioStatus('Audio playback interrupted. Try again or continue reading silently.');
    };
    window.speechSynthesis.speak(utterance);
  };

  const toggleBookmark = (pIdx: number) => {
    setAnnotations((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.includes(pIdx)
        ? prev.bookmarks.filter((p) => p !== pIdx)
        : [...prev.bookmarks, pIdx].sort((a, b) => a - b),
    }));
  };

  const addNote = (e: FormEvent) => {
    e.preventDefault();
    if (noteParagraph === null || !noteText.trim()) return;
    const quote = splitParagraphSentences(paragraphs[noteParagraph] ?? '')[0]?.spokenText ?? '';
    const nextNote: ReaderNote = {
      id: createUniqueNoteId(),
      paragraphIndex: noteParagraph,
      tag: noteTag,
      text: noteText.trim(),
      quote,
    };
    setAnnotations((prev) => ({ ...prev, notes: [...prev.notes, nextNote] }));
    setNoteText('');
    setNoteParagraph(null);
  };

  const visibleIndices = focus ? [position] : paragraphs.map((_, idx) => idx);

  return (
    <Panel className="space-y-6">
      <h2 tabIndex={-1} ref={focusHeading} className="break-words font-serif text-3xl">
        {title}
      </h2>
      <div className="flex flex-wrap items-end gap-4">
        <Field label="Text size">
          {(props) => (
            <Select
              {...props}
              value={fontSize}
              onChange={(event) => setFontSize(event.target.value as FontSize)}
            >
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
              <option value="xl">Extra large</option>
            </Select>
          )}
        </Field>
        <Button variant="secondary" aria-pressed={focus} onClick={() => setFocus(!focus)}>
          Focus on one paragraph
        </Button>
        <Button
          variant="secondary"
          type="button"
          onClick={() => (playing ? stopSpeech() : speakFrom(focus ? position : 0, 0, false))}
        >
          {playing ? <Square className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
          {playing ? 'Stop audio' : 'Read aloud'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          type="button"
          onClick={() => setSpeechRate((r) => (r === 1 ? 0.8 : 1))}
        >
          Speed: {speechRate}x
        </Button>
        <span className="text-sm text-ink-muted">{countWords(text)} words</span>
      </div>
      {audioStatus && (
        <p role="status" className="text-xs text-ink-subtle">
          {audioStatus}
        </p>
      )}
      <div
        aria-live={focus ? 'polite' : 'off'}
        className={cn(
          'max-w-prose space-y-5 break-words',
          FONT_SIZE_CLASSES[fontSize],
          FONT_FAMILY_CLASSES[fontFamily],
          LINE_SPACING_CLASSES[lineSpacing],
        )}
      >
        {visibleIndices.map((pIdx) => {
          const paragraph = paragraphs[pIdx] ?? '';
          const sentences = splitParagraphSentences(paragraph);
          const isBookmarked = bookmarks.includes(pIdx);
          return (
            <div
              key={pIdx}
              id={`read-para-${pIdx}`}
              className={cn('group relative space-y-2', isBookmarked && 'border-l-2 border-primary pl-4')}
            >
              <p>
                {sentences.map((sentence, sIdx) => {
                  const isSpoken = activeSentence?.p === pIdx && activeSentence?.s === sIdx;
                  return (
                    <span
                      key={sIdx}
                      className={cn(isSpoken && 'bg-primary/20 text-ink')}
                    >
                      {sentence.rawSlice}
                    </span>
                  );
                })}
              </p>
              <div className="flex flex-wrap items-center gap-2 font-sans text-xs">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  aria-pressed={isBookmarked}
                  onClick={() => toggleBookmark(pIdx)}
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="size-3.5 text-primary" aria-hidden />
                  ) : (
                    <Bookmark className="size-3.5" aria-hidden />
                  )}
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setNoteParagraph(noteParagraph === pIdx ? null : pIdx)}
                >
                  <MessageSquarePlus className="size-3.5" aria-hidden />
                  Add note
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => speakFrom(pIdx, 0, true)}
                >
                  <Volume2 className="size-3.5" aria-hidden />
                  Listen paragraph
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {noteParagraph !== null && (
        <form onSubmit={addNote} className="space-y-3 bg-surface-mid p-4">
          <span className="label text-primary">Add note for paragraph {noteParagraph + 1}</span>
          <div className="flex flex-wrap gap-3">
            <Select
              aria-label="Note tag"
              value={noteTag}
              onChange={(e) => setNoteTag(e.target.value as NoteTag)}
              className="w-40"
            >
              <option value="evidence">Evidence</option>
              <option value="question">Question</option>
              <option value="new word">New word</option>
            </Select>
            <Input
              aria-label="Note text"
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write a brief note or clue..."
              className="flex-1"
            />
            <Button type="submit" size="sm">
              Save note
            </Button>
          </div>
        </form>
      )}

      {focus && (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="secondary"
            disabled={position === 0}
            onClick={() => setPosition(position - 1)}
          >
            Previous
          </Button>
          <span role="status">
            Paragraph {position + 1} of {paragraphs.length}
          </span>
          <Button
            variant="secondary"
            disabled={position + 1 >= paragraphs.length}
            onClick={() => setPosition(position + 1)}
          >
            Next
          </Button>
        </div>
      )}

      {(bookmarks.length > 0 || notes.length > 0) && (
        <div className="space-y-3 border-t border-surface-high pt-4">
          <span className="label block">
            Bookmarks ({bookmarks.length}) &amp; Notes ({notes.length})
            {!sourceKey && ' · kept for this visit'}
          </span>
          {notes.length > 0 && (
            <ul className="space-y-2">
              {notes.map((n) => (
                <li key={n.id} className="flex flex-wrap items-start justify-between gap-3 bg-surface-mid p-3 text-sm">
                  <div>
                    <span className="label mr-2 text-[0.65rem] text-primary">
                      P{n.paragraphIndex + 1} · {n.tag}
                    </span>
                    <span className="text-ink">{n.text}</span>
                    {n.quote && <p className="mt-1 text-xs italic text-ink-subtle">“{n.quote}”</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (focus && position !== n.paragraphIndex) {
                          pendingScrollTargetRef.current = n.paragraphIndex;
                          setPosition(n.paragraphIndex);
                        } else {
                          document.getElementById(`read-para-${n.paragraphIndex}`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
                        }
                      }}
                    >
                      Jump
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Delete note"
                      onClick={() =>
                        setAnnotations((prev) => ({
                          ...prev,
                          notes: prev.notes.filter((item) => item.id !== n.id),
                        }))
                      }
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Panel>
  );
}

const PRIVATE_PREFIX = 'readup:private-text:v1:';
const SHELF_EVENT = 'readup-private-shelf';
function subscribeShelf(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener(SHELF_EVENT, update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(SHELF_EVENT, update);
  };
}
function shelfKeys() {
  try { return Object.keys(localStorage).filter(key => key.startsWith(PRIVATE_PREFIX)).sort().join('\n'); }
  catch { return ''; }
}

function PersonalReader() {
  const [message, setMessage] = useState('');
  const saved = useSyncExternalStore(subscribeShelf, shelfKeys, () => '').split('\n').filter(Boolean);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const pendingImport = useRef(0);
  const [draft, setDraft] = useState('');
  const [reading, setReading] = useState<'sample' | 'personal' | null>(null);
  const [personalAnnotations, setPersonalAnnotations] = useState<AnnotationState>({ bookmarks: [], notes: [] });
  const [sampleAnnotations, setSampleAnnotations] = useState<AnnotationState>({ bookmarks: [], notes: [] });

  const handleDraftChange = (nextDraft: string) => {
    pendingImport.current++;
    setSavedKey(null);
    if (nextDraft !== draft && (personalAnnotations.bookmarks.length > 0 || personalAnnotations.notes.length > 0)) {
      setPersonalAnnotations({ bookmarks: [], notes: [] });
    }
    setDraft(nextDraft);
  };

  if (reading) {
    return (
      <>
        <TextReader
          privateText={reading === 'personal'}
          title={reading === 'sample' ? 'At the window' : 'Your text'}
          text={reading === 'sample' ? SAMPLE : draft}
          sourceKey={reading === 'personal' ? savedKey : null}
          controlledAnnotations={reading === 'personal' && savedKey ? undefined : reading === 'sample' ? sampleAnnotations : personalAnnotations}
          onAnnotationsChange={reading === 'sample' ? setSampleAnnotations : setPersonalAnnotations}
        />
        <Button variant="secondary" onClick={() => setReading(null)}>
          {reading === 'personal' ? 'Edit your text' : 'Back to text choices'}
        </Button>
      </>
    );
  }
  return (
    <Panel className="space-y-5">
      <Field
        label="Paste your text"
        hint="Up to 50,000 characters. Temporary text clears when you leave. Save a copy to keep it in this browser profile."
      >
        {(props) => (
          <Textarea
            {...props}
            rows={7}
            value={draft}
            maxLength={MAX_LENGTH}
            onChange={(event) => handleDraftChange(event.target.value)}
          />
        )}
      </Field>
      <Field label="Import a UTF-8 text file">{(props) => (
        <Input {...props} type="file" accept=".txt,text/plain" onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          const request = ++pendingImport.current;
          if (!file) return;
          try {
            if (!/\.txt$/i.test(file.name) || file.size > MAX_LENGTH * 4) throw new Error();
            const value = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
            if (request !== pendingImport.current) return;
            if (value.includes('\0') || value.length > MAX_LENGTH || !countWords(value)) throw new Error();
            handleDraftChange(value);
            setMessage('Imported into your temporary draft.');
          } catch {
            if (request === pendingImport.current) setMessage('Choose a readable UTF-8 .txt file of up to 50,000 characters.');
          }
        }} />
      )}</Field>
      <Button variant="secondary" disabled={!countWords(draft)} onClick={() => {
        try {
          const key = PRIVATE_PREFIX + crypto.randomUUID();
          localStorage.setItem(key, draft);
          setSavedKey(key);
          saveAnnotations(key, personalAnnotations.bookmarks, personalAnnotations.notes);
          window.dispatchEvent(new Event(SHELF_EVENT));
          setMessage('Copy saved in this browser profile.');
        } catch { setMessage('Saving failed. Your draft is still open.'); }
      }}>Save a local copy</Button>
      <p role="status">{message}</p>
      {saved.length > 0 && <section aria-label="Local text shelf">
        <h2 className="font-serif text-2xl">Saved on this device</h2>
        <ul>{saved.map((key) => {
          let value: string | null = null;
          try { value = localStorage.getItem(key); } catch { return null; }
          if (!value) return null;
          const copy = value;
          return <li key={key} className="flex flex-wrap items-center gap-2 py-2">
            <button className="break-all text-left text-primary underline" onClick={() => {
              handleDraftChange(copy);
              setSavedKey(key);
              setReading('personal');
            }}>{copy.trim().slice(0, 72)}</button>
            <Button size="sm" variant="ghost" onClick={() => {
              try {
                localStorage.removeItem(`readup:notes:v1:${key}`);
                localStorage.removeItem(`readup:paragraph:${key}`);
                localStorage.removeItem(key);
                if (savedKey === key) setSavedKey(null);
                window.dispatchEvent(new Event(SHELF_EVENT)); setMessage('Saved copy removed.'); }
              catch { setMessage('Could not remove the saved copy.'); }
            }}>Remove copy</Button>
          </li>;
        })}</ul>
      </section>}
      <div className="flex flex-wrap gap-3">
        <Button disabled={countWords(draft) === 0} onClick={() => setReading('personal')}>
          Read my text
        </Button>
        <Button variant="secondary" onClick={() => setReading('sample')}>
          Try a sample story
        </Button>
      </div>
    </Panel>
  );
}

function PublishedReader({ id }: { id: string }) {
  const passage = useQuery({ queryKey: queryKeys.passage(id), queryFn: () => api.passage(id) });
  if (passage.isPending) return <Spinner label="Loading passage" />;
  if (passage.isError)
    return <ErrorState error={passage.error} onRetry={() => void passage.refetch()} />;
  return (
    <>
      <TextReader title={passage.data.title} text={passage.data.content} sourceKey={`passage:${id}`} />
      <ButtonLink href={`/practice/${encodeURIComponent(id)}`} variant="secondary">
        Train with this passage
      </ButtonLink>
    </>
  );
}

export function ReadingRoom() {
  const id = useSearchParams().get('passage');
  return (
    <>
      <PageHeader
        title="Reading room"
        description="Read at your own pace. Take as long as you like on each paragraph."
      />
      <div className="flex max-w-4xl flex-col items-start gap-5 [&>section]:w-full">
        {id ? <PublishedReader key={id} id={id} /> : <PersonalReader />}
        <div className="flex flex-wrap gap-5 text-sm text-primary underline">
          <ButtonLink href="/library" variant="ghost">
            Choose a library passage
          </ButtonLink>
          {id && (
            <ButtonLink href="/read" variant="ghost">
              Paste your own text
            </ButtonLink>
          )}
          <ButtonLink href="/learn" variant="ghost">
            Try a first lesson
          </ButtonLink>
        </div>
      </div>
    </>
  );
}
