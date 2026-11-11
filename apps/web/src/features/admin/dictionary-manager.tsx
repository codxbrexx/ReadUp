'use client';

import type { CefrLevel, DictionaryWord, DictionaryWordInput } from '@readup/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Pencil, Search, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { PageHeader, Panel } from '@/components/ui/data';
import { ErrorState, Skeleton } from '@/components/ui/feedback';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { api, queryKeys } from '@/lib/api';
import { errorMessage } from '@/lib/api-client';

const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const PARTS_OF_SPEECH = ['noun', 'verb', 'adjective', 'adverb', 'phrase'];
const WORD_PATTERN = /^[a-z][a-z'-]{0,39}$/;

const EMPTY: DictionaryWordInput = { word: '', partOfSpeech: 'noun', meaning: '', example: '', cefr: null };

function WordForm({ editing, onDone }: { editing: DictionaryWord | null; onDone: () => void }) {
  const queryClient = useQueryClient();
  const [values, setValues] = useState<DictionaryWordInput>(editing ?? EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const set = <K extends keyof DictionaryWordInput>(key: K, value: DictionaryWordInput[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const word = values.word.trim().toLowerCase();
  const errors = {
    word: WORD_PATTERN.test(word) ? undefined : 'Use one lower-case English word (letters, hyphen or apostrophe).',
    meaning: values.meaning.trim().length >= 3 ? undefined : 'Write a short, learner-friendly meaning.',
    example: values.example.trim().length >= 3 ? undefined : 'Add an example sentence.',
  };

  const save = useMutation({
    mutationFn: (input: DictionaryWordInput) => (editing ? api.admin.updateWord(editing.word, input) : api.admin.createWord(input)),
    onSuccess: (saved) => {
      toast.success(editing ? `“${saved.word}” updated.` : `“${saved.word}” added.`);
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
      void queryClient.invalidateQueries({ queryKey: ['passage'] });
      setValues(EMPTY);
      setSubmitted(false);
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    save.mutate({ ...values, word, meaning: values.meaning.trim(), example: values.example.trim() });
  };
  const shown = (message?: string) => (submitted ? message : undefined);

  return (
    <Panel>
      <h2 className="mb-6 font-serif text-2xl text-ink">{editing ? `Edit “${editing.word}”` : 'Add a word'}</h2>
      <form onSubmit={submit} noValidate className="grid gap-6 md:grid-cols-3">
        <Field label="Word (base form)" hint="Inflected forms like “harvests” are matched automatically." error={shown(errors.word)}>
          {(a11y) => <Input {...a11y} value={values.word} disabled={Boolean(editing)} onChange={(e) => set('word', e.target.value)} />}
        </Field>
        <Field label="Part of speech">
          {(a11y) => (
            <Select {...a11y} value={values.partOfSpeech} onChange={(e) => set('partOfSpeech', e.target.value)}>
              {PARTS_OF_SPEECH.map((part) => (
                <option key={part} value={part}>
                  {part}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="CEFR level">
          {(a11y) => (
            <Select {...a11y} value={values.cefr ?? ''} onChange={(e) => set('cefr', (e.target.value || null) as CefrLevel | null)}>
              <option value="">Not set</option>
              {CEFR_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Meaning" error={shown(errors.meaning)} className="md:col-span-3">
          {(a11y) => <Textarea {...a11y} rows={2} maxLength={300} value={values.meaning} onChange={(e) => set('meaning', e.target.value)} />}
        </Field>
        <Field label="Example sentence" error={shown(errors.example)} className="md:col-span-3">
          {(a11y) => <Input {...a11y} maxLength={300} value={values.example} onChange={(e) => set('example', e.target.value)} />}
        </Field>
        <div className="flex gap-3 md:col-span-3">
          <Button type="submit" loading={save.isPending}>
            {editing ? 'Save changes' : 'Add word'}
          </Button>
          {editing && (
            <Button variant="ghost" onClick={onDone}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </Panel>
  );
}

export function DictionaryManager() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<DictionaryWord | null>(null);
  const debounced = useDebouncedValue(search.trim());
  const words = useQuery({ queryKey: queryKeys.admin.words(debounced), queryFn: () => api.admin.words(debounced || undefined) });

  const remove = useMutation({
    mutationFn: (word: string) => api.admin.deleteWord(word),
    onSuccess: (_, word) => {
      toast.success(`“${word}” deleted.`);
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
      void queryClient.invalidateQueries({ queryKey: ['passage'] });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const confirmDelete = (word: string) => {
    if (window.confirm(`Delete “${word}” from the dictionary? Learners who saved it keep their copy.`)) remove.mutate(word);
  };

  return (
    <>
      <Link href="/admin" className="label mb-4 flex w-fit items-center gap-2 hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        Content
      </Link>
      <PageHeader
        eyebrow="Admin"
        title="Dictionary"
        description="Words in the dictionary are underlined wherever they appear in a passage, so learners can look them up and save them."
      />
      <div className="flex flex-col gap-px">
        <WordForm key={editing?.word ?? 'new'} editing={editing} onDone={() => setEditing(null)} />
        <Panel>
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-serif text-2xl text-ink">
              {Array.isArray(words.data) ? `${words.data.length} words` : 'Words'}
            </h2>
            <label className="relative block sm:w-72">
              <span className="sr-only">Search the dictionary</span>
              <Search className="pointer-events-none absolute left-0 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
              <Input type="search" placeholder="Search words or meanings" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-6" />
            </label>
          </div>
          {words.isError ? (
            <ErrorState error={words.error} onRetry={() => void words.refetch()} />
          ) : words.isPending ? (
            <Skeleton className="h-64" />
          ) : !Array.isArray(words.data) ? (
            <ErrorState
              error={new Error('Unable to load dictionary right now. Please try again.')}
              onRetry={() => void words.refetch()}
            />
          ) : (
            <div className="max-h-[36rem] overflow-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr>
                    {['Word', 'Type', 'CEFR', 'Meaning', ''].map((column, i) => (
                      <th key={i} scope="col" className="label sticky top-0 bg-surface-low pb-3 pr-4 text-[0.65rem]">
                        {column || <span className="sr-only">Actions</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {words.data.map((entry) => (
                    <tr key={entry.word} className="odd:bg-surface-mid">
                      <td className="py-2 pr-4 font-serif text-lg text-ink">{entry.word}</td>
                      <td className="py-2 pr-4 text-ink-muted">{entry.partOfSpeech}</td>
                      <td className="py-2 pr-4 text-ink-muted">{entry.cefr ?? ''}</td>
                      <td className="max-w-md py-2 pr-4 text-ink">{entry.meaning}</td>
                      <td className="py-2">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => setEditing(entry)} aria-label={`Edit ${entry.word}`}>
                            <Pencil className="size-4" aria-hidden />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => confirmDelete(entry.word)} aria-label={`Delete ${entry.word}`}>
                            <Trash2 className="size-4" aria-hidden />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
