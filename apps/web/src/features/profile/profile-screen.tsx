'use client';

import { type LevelSlug, MAX_TARGET_WPM, MIN_TARGET_WPM, READING_LEVELS } from '@readup/reading-engine';
import type { PracticeMode, ReadingGoal, UserProfile } from '@readup/types';
import { Copy } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { toast } from 'sonner';
import { Button, ButtonLink } from '@/components/ui/button';
import { PageHeader, Panel } from '@/components/ui/data';
import { PageSpinner } from '@/components/ui/feedback';
import { Field, Input, Select } from '@/components/ui/field';
import { SegmentedControl } from '@/components/ui/segmented';
import { useProfile, useUpdateProfile } from '@/features/auth/use-profile';
import {
  type FontFamily,
  type FontSize,
  type LineSpacing,
  useReaderPreferences,
} from '@/features/practice/reader-preferences';
import { errorMessage } from '@/lib/api-client';

const GOAL_LABELS: Record<ReadingGoal, string> = {
  BALANCED: 'Balanced',
  SPEED: 'Speed',
  COMPREHENSION: 'Understanding',
};

function TrainingForm({ profile }: { profile: UserProfile }) {
  const update = useUpdateProfile();
  const [name, setName] = useState(profile.name);
  const [levelSlug, setLevelSlug] = useState<LevelSlug>(profile.levelSlug);
  const [goal, setGoal] = useState<ReadingGoal>(profile.goal);
  const [dailyGoal, setDailyGoal] = useState(String(profile.dailyGoalMinutes));
  const [targetWpm, setTargetWpm] = useState(profile.targetWpm);
  const nameError = name.trim().length === 0 ? 'Enter a name.' : undefined;
  const dailyGoalMinutes = Number(dailyGoal);
  const dailyGoalError =
    Number.isInteger(dailyGoalMinutes) && dailyGoalMinutes >= 5 && dailyGoalMinutes <= 120
      ? undefined
      : 'Enter a whole number of minutes between 5 and 120.';

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (nameError || dailyGoalError) return;
    update.mutate(
      { name: name.trim(), levelSlug, goal, dailyGoalMinutes, targetWpm },
      {
        onSuccess: () => toast.success('Training preferences saved.'),
        onError: (error) => toast.error(errorMessage(error)),
      },
    );
  };

  return (
    <Panel>
      <h2 className="mb-6 font-sans text-xl font-semibold tracking-tight text-ink">Training</h2>
      <form onSubmit={submit} className="grid gap-8 md:grid-cols-2">
        <Field label="Name" error={nameError}>
          {(a11y) => <Input {...a11y} value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Field label="Level" hint="ReadUp suggests when to move up.">
          {(a11y) => (
            <Select {...a11y} value={levelSlug} onChange={(e) => setLevelSlug(e.target.value as LevelSlug)}>
              {READING_LEVELS.map((level) => (
                <option key={level.slug} value={level.slug}>
                  {level.name} ({level.cefr})
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Goal">
          {(a11y) => (
            <Select {...a11y} value={goal} onChange={(e) => setGoal(e.target.value as ReadingGoal)}>
              {(Object.keys(GOAL_LABELS) as ReadingGoal[]).map((value) => (
                <option key={value} value={value}>
                  {GOAL_LABELS[value]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Daily goal (minutes)" hint="Between 5 and 120." error={dailyGoalError}>
          {(a11y) => (
            <Input {...a11y} type="number" inputMode="numeric" min={5} max={120} value={dailyGoal} onChange={(e) => setDailyGoal(e.target.value)} />
          )}
        </Field>
        <Field label="Training pace (WPM)" hint="Used by Pacer and Flash. Recommendations adjust it after each session." className="md:col-span-2">
          {(a11y) => (
            <div className="flex items-center gap-4">
              <input
                {...a11y}
                type="range"
                min={MIN_TARGET_WPM}
                max={MAX_TARGET_WPM}
                step={10}
                value={targetWpm}
                onChange={(e) => setTargetWpm(Number(e.target.value))}
                aria-valuetext={`${targetWpm} words per minute`}
                className="w-full max-w-md"
              />
              <span className="font-sans text-2xl font-bold tracking-tight tabular-nums text-primary">{targetWpm}</span>
            </div>
          )}
        </Field>
        <div className="md:col-span-2">
          <Button type="submit" loading={update.isPending}>
            Save preferences
          </Button>
        </div>
      </form>
    </Panel>
  );
}

function ReadingPreferences() {
  const prefs = useReaderPreferences();
  return (
    <Panel className="flex flex-col gap-6">
      <div>
        <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Reading</h2>
        <p className="mt-1 text-sm text-ink-muted">Saved on this device and applied as soon as you change them.</p>
      </div>
      <div className="flex flex-col gap-3">
        <span className="label">Default mode</span>
        <SegmentedControl<PracticeMode>
          label="Default mode"
          options={[
            { value: 'MEASURE', label: 'Measure' },
            { value: 'PACER', label: 'Pacer' },
            { value: 'FLASH', label: 'Flash' },
            { value: 'SCROLL', label: 'Scroll' },
          ]}
          value={prefs.mode}
          onChange={prefs.setMode}
        />
      </div>
      <div className="flex flex-col gap-3">
        <span className="label">Text size</span>
        <SegmentedControl<FontSize>
          label="Text size"
          options={[
            { value: 'sm', label: 'S' },
            { value: 'md', label: 'M' },
            { value: 'lg', label: 'L' },
            { value: 'xl', label: 'XL' },
          ]}
          value={prefs.fontSize}
          onChange={prefs.setFontSize}
        />
      </div>
      <div className="flex flex-col gap-3">
        <span className="label">Reading font</span>
        <SegmentedControl<FontFamily>
          label="Reading font"
          options={[
            { value: 'literata', label: 'Literata' },
            { value: 'editorial', label: 'Source Serif' },
            { value: 'hyperlegible', label: 'Hyperlegible' },
            { value: 'mono', label: 'Mono' },
          ]}
          value={prefs.fontFamily}
          onChange={prefs.setFontFamily}
        />
      </div>
      <div className="flex flex-col gap-3">
        <span className="label">Line spacing</span>
        <SegmentedControl<LineSpacing>
          label="Line spacing"
          options={[
            { value: 'compact', label: 'Compact' },
            { value: 'comfortable', label: 'Comfortable' },
            { value: 'relaxed', label: 'Relaxed' },
          ]}
          value={prefs.lineSpacing}
          onChange={prefs.setLineSpacing}
        />
      </div>
      <div className="flex flex-col gap-3">
        <span className="label">Words per step (Pacer and Flash)</span>
        <SegmentedControl
          label="Words per step"
          options={[1, 2, 3].map((n) => ({ value: n, label: String(n) }))}
          value={prefs.chunkSize}
          onChange={prefs.setChunkSize}
        />
      </div>
    </Panel>
  );
}

function LearnerIdentity({ profile }: { profile: UserProfile }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.id);
      toast.success('Learner ID copied.');
    } catch {
      toast.error('Copy failed. Select the ID and copy it manually.');
    }
  };
  return (
    <Panel className="flex flex-col gap-4">
      <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Your learner ID</h2>
      <p className="text-sm leading-relaxed text-ink-muted">
        Manage your sign-in or add an email and password to keep your reading history when you change devices.
      </p>
      <ButtonLink href="/account" variant="secondary" className="self-start">Manage account</ButtonLink>
      <div className="flex flex-wrap items-center gap-3">
        <code className="select-all rounded-lg border border-outline bg-surface-mid px-3 py-2 font-mono text-sm text-ink">{profile.id}</code>
        <Button variant="secondary" size="sm" onClick={() => void copy()}>
          <Copy className="size-4" aria-hidden />
          Copy
        </Button>
      </div>
      {profile.role === 'ADMIN' ? (
        <p className="text-xs text-success">This profile has administrator access.</p>
      ) : (
        <p className="text-xs text-ink-subtle">To give this profile content tools, run: pnpm make-admin {profile.id}</p>
      )}
    </Panel>
  );
}

export function ProfileScreen() {
  const { data: profile } = useProfile();
  if (!profile) return <PageSpinner />;
  return (
    <>
      <PageHeader eyebrow="Profile" title="Settings" />
      <div className="flex flex-col gap-4">
        <TrainingForm key={profile.id} profile={profile} />
        <div className="grid gap-4 lg:grid-cols-2">
          <ReadingPreferences />
          <LearnerIdentity profile={profile} />
        </div>
      </div>
    </>
  );
}
