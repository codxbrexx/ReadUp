'use client';

import { type LevelSlug, READING_LEVELS } from '@readup/reading-engine';
import type { ReadingGoal } from '@readup/types';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/field';
import { SegmentedControl } from '@/components/ui/segmented';
import { ReadUpMark } from '@/components/layout/logo';
import { useProfile, useUpdateProfile } from '@/features/auth/use-profile';
import { errorMessage } from '@/lib/api-client';
import { cn } from '@/lib/utils';

const SAMPLES: Record<LevelSlug, string> = {
  starter: 'Sam goes to the park on Sunday. He takes his dog, Max.',
  basic: 'He was nervous, so he arrived twenty minutes early.',
  intermediate: 'A habit forms when an action is linked to a reliable cue.',
  advanced: 'Fragmented attention may undermine the capacity for sustained concentration.',
};

const GOALS: Array<{ value: ReadingGoal; label: string; description: string }> = [
  { value: 'BALANCED', label: 'Balanced', description: 'Grow speed and understanding together.' },
  { value: 'SPEED', label: 'Speed', description: 'Read faster for exams, work and study.' },
  { value: 'COMPREHENSION', label: 'Understanding', description: 'Read with more confidence and less re-reading.' },
];

export function OnboardingScreen() {
  const router = useRouter();
  const { data: profile } = useProfile();
  const update = useUpdateProfile();
  const [name, setName] = useState('');
  const [level, setLevel] = useState<LevelSlug>('starter');
  const [goal, setGoal] = useState<ReadingGoal>('BALANCED');
  const [minutes, setMinutes] = useState(10);

  useEffect(() => {
    if (profile?.onboarded) router.replace('/dashboard');
  }, [profile?.onboarded, router]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    update.mutate(
      { name: name.trim() || undefined, levelSlug: level, goal, dailyGoalMinutes: minutes, completeOnboarding: true },
      {
        onSuccess: () => router.replace('/dashboard'),
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  };

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-4xl flex-col gap-12">
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <ReadUpMark className="size-6" />
          <span className="label text-primary">Welcome to ReadUp</span>
        </div>
        <h1 className="font-serif text-4xl text-ink md:text-5xl">Set up your training</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
          Three quick choices. You can change all of them later on your profile, and ReadUp will suggest when to move
          up a level.
        </p>
      </header>

      <Field label="What should we call you? (optional)" className="max-w-sm">
        {(a11y) => <Input {...a11y} value={name} maxLength={60} placeholder="Reader" onChange={(e) => setName(e.target.value)} />}
      </Field>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-4 font-serif text-2xl text-ink">1. Which sentence feels comfortable to read?</legend>
        <div role="radiogroup" aria-label="Starting level" className="grid gap-3 sm:grid-cols-2">
          {READING_LEVELS.map((option) => {
            const checked = option.slug === level;
            return (
              <button
                key={option.slug}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => setLevel(option.slug)}
                className={cn(
                  'flex flex-col gap-2 rounded-xl border p-5 text-left transition-all',
                  checked
                    ? 'border-primary bg-primary/[0.04] ring-1 ring-primary/30 shadow-xs'
                    : 'border-outline/85 bg-surface-low hover:border-ink-subtle/60 hover:bg-surface-mid/50',
                )}
              >
                <span className="label">
                  <span className={checked ? 'text-primary' : undefined}>{option.name}</span> · {option.cefr}
                </span>
                <span className="font-serif text-xl text-ink">“{SAMPLES[option.slug]}”</span>
                <span className="text-xs text-ink-subtle">{option.description}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-4 font-serif text-2xl text-ink">2. What matters most to you?</legend>
        <div role="radiogroup" aria-label="Reading goal" className="grid gap-3 sm:grid-cols-3">
          {GOALS.map((option) => {
            const checked = option.value === goal;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={checked}
                onClick={() => setGoal(option.value)}
                className={cn(
                  'flex flex-col gap-2 rounded-xl border p-5 text-left transition-all',
                  checked
                    ? 'border-primary bg-primary/[0.04] ring-1 ring-primary/30 shadow-xs'
                    : 'border-outline/85 bg-surface-low hover:border-ink-subtle/60 hover:bg-surface-mid/50',
                )}
              >
                <span className={cn('font-serif text-xl', checked ? 'text-primary' : 'text-ink')}>{option.label}</span>
                <span className="text-sm text-ink-muted">{option.description}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-4 font-serif text-2xl text-ink">3. How many minutes a day?</legend>
        <SegmentedControl
          label="Daily goal in minutes"
          options={[5, 10, 15, 20, 30].map((value) => ({ value, label: `${value} min` }))}
          value={minutes}
          onChange={setMinutes}
        />
      </fieldset>

      <div>
        <Button type="submit" size="lg" loading={update.isPending}>
          Start training
        </Button>
      </div>
    </form>
  );
}
