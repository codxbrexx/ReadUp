'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { analyzeText, READING_LEVELS } from '@readup/reading-engine';
import type { AdminPassage } from '@readup/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { type Control, type UseFormRegister, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { LevelBadge, Panel } from '@/components/ui/data';
import { ErrorState, PageSpinner } from '@/components/ui/feedback';
import { Field, Input, Select, Textarea } from '@/components/ui/field';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { api, queryKeys } from '@/lib/api';
import { errorMessage } from '@/lib/api-client';
import { levelName } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  EMPTY_PASSAGE,
  emptyQuestion,
  MAX_QUESTIONS,
  OPTION_SLOTS,
  type PassageFormValues,
  passageFormSchema,
  toFormValues,
  toPassageInput,
} from './passage-form';

function AnalysisPanel({ control }: { control: Control<PassageFormValues> }) {
  const content = useDebouncedValue(useWatch({ control, name: 'content' }), 300);
  const levelSlug = useWatch({ control, name: 'levelSlug' });
  const analysis = useMemo(() => analyzeText(content), [content]);
  const rows: Array<[string, string]> = [
    ['Words', String(analysis.wordCount)],
    ['Sentences', String(analysis.sentenceCount)],
    ['Words per sentence', String(analysis.averageSentenceLength)],
    ['Reading ease', `${analysis.fleschReadingEase} / 100`],
    ['Grade level', String(analysis.fleschKincaidGrade)],
    ['Complex words', `${Math.round(analysis.complexWordRatio * 100)}%`],
    ['Reading time', `≈ ${analysis.estimatedMinutes} min`],
  ];
  return (
    <aside aria-label="Difficulty analysis" className="flex flex-col gap-5 bg-surface-mid p-6 lg:sticky lg:top-20">
      <h2 className="label text-primary">Difficulty analysis</h2>
      <div className="flex items-center gap-3">
        <span className="font-serif text-4xl text-ink">{analysis.cefr}</span>
        <LevelBadge level={analysis.suggestedLevel} />
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="text-right tabular-nums text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-xs leading-relaxed text-ink-subtle">
        {levelSlug === ''
          ? `Level is on Auto, so this passage will be saved as ${levelName(analysis.suggestedLevel)}.`
          : `Saved as ${levelName(levelSlug)}. The estimate suggests ${levelName(analysis.suggestedLevel)}.`}{' '}
        The estimate combines sentence structure (Flesch-Kincaid) with the share of long words.
      </p>
    </aside>
  );
}

function QuestionEditor({
  index,
  control,
  register,
  errors,
  onRemove,
  setOptions,
}: {
  index: number;
  control: Control<PassageFormValues>;
  register: UseFormRegister<PassageFormValues>;
  errors: { prompt?: string; options?: string; correctIndex?: string; explanation?: string };
  onRemove: () => void;
  setOptions: (options: string[]) => void;
}) {
  const correctIndex = useWatch({ control, name: `questions.${index}.correctIndex` });
  return (
    <fieldset className="flex flex-col gap-5 bg-surface-low p-5">
      <div className="flex items-center justify-between">
        <legend className="label">Question {index + 1}</legend>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => setOptions(['True', 'False', '', ''])}>
            Make true / false
          </Button>
          <Button variant="ghost" size="icon" onClick={onRemove} aria-label={`Remove question ${index + 1}`}>
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      </div>
      <Field label="Question" error={errors.prompt}>
        {(a11y) => <Input {...a11y} {...register(`questions.${index}.prompt`)} />}
      </Field>
      <div className="flex flex-col gap-3">
        <span className="label">Options (select the correct one)</span>
        {Array.from({ length: OPTION_SLOTS }, (_, optionIndex) => (
          <div key={optionIndex} className="flex items-center gap-3">
            <input
              type="radio"
              value={optionIndex}
              checked={correctIndex === optionIndex}
              aria-label={`Option ${optionIndex + 1} is correct`}
              {...register(`questions.${index}.correctIndex`, { valueAsNumber: true })}
            />
            <Input
              aria-label={`Option ${optionIndex + 1}`}
              placeholder={optionIndex < 2 ? `Option ${optionIndex + 1}` : `Option ${optionIndex + 1} (optional)`}
              className={cn(correctIndex === optionIndex && 'border-success')}
              {...register(`questions.${index}.options.${optionIndex}`)}
            />
          </div>
        ))}
        {(errors.options || errors.correctIndex) && (
          <p role="alert" className="text-xs text-error">
            {errors.options ?? errors.correctIndex}
          </p>
        )}
      </div>
      <Field label="Explanation shown after the quiz" error={errors.explanation}>
        {(a11y) => <Textarea {...a11y} rows={2} {...register(`questions.${index}.explanation`)} />}
      </Field>
    </fieldset>
  );
}

function EditorForm({ passage }: { passage: AdminPassage | null }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const form = useForm<PassageFormValues>({
    resolver: zodResolver(passageFormSchema),
    defaultValues: passage ? toFormValues(passage) : EMPTY_PASSAGE,
  });
  const questions = useFieldArray({ control: form.control, name: 'questions' });
  const { errors } = form.formState;

  const refreshLists = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin'] });
    void queryClient.invalidateQueries({ queryKey: ['passages'] });
    void queryClient.invalidateQueries({ queryKey: queryKeys.topics });
    void queryClient.invalidateQueries({ queryKey: queryKeys.recommended });
  };

  const save = useMutation({
    mutationFn: (values: PassageFormValues) =>
      passage ? api.admin.updatePassage(passage.id, toPassageInput(values)) : api.admin.createPassage(toPassageInput(values)),
    onSuccess: (saved) => {
      refreshLists();
      queryClient.setQueryData(queryKeys.admin.passage(saved.id), saved);
      void queryClient.invalidateQueries({ queryKey: queryKeys.passage(saved.id) });
      toast.success(saved.published ? 'Passage saved and published.' : 'Draft saved.');
      if (!passage) router.replace(`/admin/passages/${saved.id}`);
      else form.reset(toFormValues(saved));
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const remove = useMutation({
    mutationFn: () => api.admin.deletePassage(passage!.id),
    onSuccess: () => {
      refreshLists();
      toast.success('Passage deleted.');
      router.replace('/admin');
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const confirmDelete = () => {
    if (window.confirm(`Delete "${passage?.title}"? This cannot be undone.`)) remove.mutate();
  };

  return (
    <form onSubmit={form.handleSubmit((values) => save.mutate(values))} noValidate className="flex flex-col gap-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-3">
          <Link href="/admin" className="label flex w-fit items-center gap-2 hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden />
            Content
          </Link>
          <h1 className="font-serif text-4xl text-ink">{passage ? 'Edit passage' : 'New passage'}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" className="size-4 accent-[var(--color-primary)]" {...form.register('published')} />
            Published
          </label>
          {passage && (
            <Button variant="danger" onClick={confirmDelete} loading={remove.isPending}>
              Delete
            </Button>
          )}
          <Button type="submit" loading={save.isPending}>
            Save
          </Button>
        </div>
      </div>

      <div className="grid gap-px lg:grid-cols-[1fr_20rem] lg:items-start">
        <div className="flex flex-col gap-px">
          <Panel className="grid gap-6 md:grid-cols-2">
            <Field label="Title" error={errors.title?.message} className="md:col-span-2">
              {(a11y) => <Input {...a11y} {...form.register('title')} />}
            </Field>
            <Field label="Summary (shown on library cards)" error={errors.summary?.message} className="md:col-span-2">
              {(a11y) => <Input {...a11y} {...form.register('summary')} />}
            </Field>
            <Field label="Topic" hint="For example Science, Work or Stories." error={errors.topic?.message}>
              {(a11y) => <Input {...a11y} {...form.register('topic')} />}
            </Field>
            <Field label="Level">
              {(a11y) => (
                <Select {...a11y} {...form.register('levelSlug')}>
                  <option value="">Auto (from difficulty analysis)</option>
                  {READING_LEVELS.map((level) => (
                    <option key={level.slug} value={level.slug}>
                      {level.name} ({level.cefr})
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Passage text" hint="Separate paragraphs with a blank line." error={errors.content?.message} className="md:col-span-2">
              {(a11y) => <Textarea {...a11y} rows={14} className="font-serif text-base" {...form.register('content')} />}
            </Field>
          </Panel>

          <Panel className="flex flex-col gap-px p-0 md:p-0">
            <div className="flex items-center justify-between p-6">
              <h2 className="font-serif text-2xl text-ink">Quiz</h2>
              <Button
                variant="secondary"
                size="sm"
                disabled={questions.fields.length >= MAX_QUESTIONS}
                onClick={() => questions.append(emptyQuestion())}
              >
                <Plus className="size-4" aria-hidden />
                Add question
              </Button>
            </div>
            {errors.questions?.message && (
              <p role="alert" className="px-6 pb-4 text-sm text-error">
                {errors.questions.message}
              </p>
            )}
            {questions.fields.map((field, index) => {
              const questionErrors = errors.questions?.[index];
              return (
                <QuestionEditor
                  key={field.id}
                  index={index}
                  control={form.control}
                  register={form.register}
                  onRemove={() => questions.remove(index)}
                  setOptions={(options) =>
                    form.setValue(`questions.${index}.options`, options, { shouldDirty: true, shouldValidate: form.formState.isSubmitted })
                  }
                  errors={{
                    prompt: questionErrors?.prompt?.message,
                    options: questionErrors?.options?.message ?? questionErrors?.options?.root?.message,
                    correctIndex: questionErrors?.correctIndex?.message,
                    explanation: questionErrors?.explanation?.message,
                  }}
                />
              );
            })}
          </Panel>
        </div>
        <AnalysisPanel control={form.control} />
      </div>
    </form>
  );
}

export function PassageEditor({ passageId: routeId }: { passageId?: string }) {
  const pathname = usePathname();
  const passageId = routeId === '_' ? (pathname?.split('/').filter(Boolean).at(-1) ?? routeId) : routeId;
  const passage = useQuery({
    queryKey: queryKeys.admin.passage(passageId ?? ''),
    queryFn: () => api.admin.passage(passageId!),
    enabled: Boolean(passageId),
  });
  if (!passageId) return <EditorForm passage={null} />;
  if (passage.isPending) return <PageSpinner label="Loading passage" />;
  if (passage.isError || !passage.data) {
    return (
      <ErrorState
        error={passage.error ?? new Error('Unable to load passage right now. Please try again.')}
        onRetry={() => void passage.refetch()}
      />
    );
  }
  return <EditorForm key={passage.data.id} passage={passage.data} />;
}
