'use client';

import { useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { useSpellingStore } from '@/features/spelling/spelling-store';
import { BAND_ATLAS, type AtlasBand } from './atlas-data';

// The cue supplies a base form or a limited set of letters so each prompt has a determinate answer.
const ITEMS: Record<AtlasBand, [string, string][]> = {
  foundations: [
    ['Arrange t, a, c to name a pet.', 'cat'],
    ['Arrange n, u, s to name our star.', 'sun'],
    ['Arrange p, a, m to name a drawing of places.', 'map'],
  ],
  A1: [
    ['Add s to book.', 'books'],
    ['Complete w_ter, a drink.', 'water'],
    ['Complete fr_end, someone you like.', 'friend'],
  ],
  A2: [
    ['Write the plural of baby.', 'babies'],
    ['Add ing to run.', 'running'],
    ['Write the past tense of carry.', 'carried'],
  ],
  B1: [
    ['Add ness to happy.', 'happiness'],
    ['Add ing to decide.', 'deciding'],
    ['Add ed to prefer.', 'preferred'],
  ],
  B2: [
    ['Form the noun ending in ance from appear.', 'appearance'],
    ['Form the noun ending in sion from permit.', 'permission'],
    ['Add ly to automatic.', 'automatically'],
  ],
  C1: [
    ['Complete consc_ent_ous, meaning diligent.', 'conscientious'],
    ['Form the noun ending in ity from ambiguous.', 'ambiguity'],
    ['Add ly to unequivocal.', 'unequivocally'],
  ],
  C2: [
    ['Complete id_os_ncrasy, an individual peculiarity.', 'idiosyncrasy'],
    ['Complete acqu_es_ence, meaning quiet acceptance.', 'acquiescence'],
    ['Form the noun ending in ity from heterogeneous.', 'heterogeneity'],
  ],
};

type Score = { band: AtlasBand; correct: number; answered: number };
const bands = BAND_ATLAS.map((sample) => sample.band);

export function SpellingSampler() {
  const active = useSpellingStore((s) => s.band);
  const apply = useSpellingStore((s) => s.setBand);
  const [band, setBand] = useState<AtlasBand>(active);
  const [answers, setAnswers] = useState(['', '', '']);
  const [scores, setScores] = useState<Score[]>([]);
  const [choice, setChoice] = useState<AtlasBand>(active);
  const [finished, setFinished] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  function start(next: AtlasBand) {
    setBand(next);
    setScores([]);
    setAnswers(['', '', '']);
    setFinished(false);
    setConfirmed(false);
  }

  function score() {
    const words = answers.map((word) => word.trim().toLowerCase());
    const answered = words.filter(Boolean).length;
    const correct = ITEMS[band].filter((item, index) => item[1] === words[index]).length;
    const history = [...scores, { band, answered, correct }];
    setScores(history);
    const index = bands.indexOf(band);
    const adjacent = correct === 3 ? bands[index + 1] : correct < 2 ? bands[index - 1] : undefined;
    if (answered === 3 && history.length === 1 && adjacent) {
      setBand(adjacent);
      setAnswers(['', '', '']);
      return;
    }
    const demonstrated = bands.filter((level) =>
      history.some(
        (result) => result.band === level && result.answered === 3 && result.correct >= 2
      )
    );
    setChoice(demonstrated.at(-1) ?? (answered === 3 ? bands[Math.max(0, index - 1)]! : active));
    setFinished(true);
  }

  return (
    <Panel className="mt-4 space-y-5">
      <div className="space-y-1">
        <span className="label text-primary">Spelling placement sampler</span>
        <h2 className="font-serif text-2xl text-ink">Find a spelling starting point</h2>
        <p className="text-sm text-ink-muted">
          Try up to six words. Skip any word by leaving it blank. Only confirming a band changes your spelling practice.
        </p>
      </div>
      {!scores.length && !finished && (
        <label className="inline-flex flex-wrap items-center gap-3 text-sm font-medium text-ink">
          <span>Starting spelling band</span>
          <select
            value={band}
            onChange={(e) => start(e.target.value as AtlasBand)}
            className="rounded-lg border border-outline bg-surface-low px-3 py-1.5 text-sm font-medium text-ink shadow-2xs focus:border-primary focus:outline-none"
          >
            {bands.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      )}
      {!finished && (
        <fieldset key={band} className="space-y-3 rounded-xl border border-outline/75 bg-surface-mid/50 p-4">
          <legend className="label px-1 text-primary">{band} spelling sample</legend>
          {ITEMS[band].map(([prompt], index) => (
            <label className="block space-y-1.5 text-sm font-medium text-ink" key={prompt}>
              <span>{prompt}</span>
              <input
                className="block w-full max-w-xs rounded-lg border border-outline bg-surface-low px-3.5 py-2 text-sm text-ink focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
                value={answers[index]}
                onChange={(e) =>
                  setAnswers(answers.map((old, i) => (i === index ? e.target.value : old)))
                }
              />
            </label>
          ))}
          <Button onClick={score}>Check spelling sample</Button>
        </fieldset>
      )}
      {!!scores.length && (
        <div aria-live="polite" className="space-y-1 rounded-xl border border-outline/75 bg-surface-mid/60 p-4 text-sm text-ink">
          {scores.map((s) => (
            <p key={s.band}>
              <strong>{s.band}</strong> — {s.correct} correct, {s.answered} of 3 answered.
            </p>
          ))}
        </div>
      )}
      {finished && (
        <div className="space-y-3 rounded-xl border border-outline/75 bg-surface-mid/50 p-4">
          <p className="text-sm text-ink-muted">
            {scores.some((s) => s.answered < 3)
              ? 'Limited evidence. Choose a comfortable band.'
              : 'Try the suggested band or pick another.'}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
              <span>Spelling practice band</span>
              <select
                value={choice}
                onChange={(e) => {
                  setChoice(e.target.value as AtlasBand);
                  setConfirmed(false);
                }}
                className="rounded-lg border border-outline bg-surface-low px-3 py-1.5 text-sm font-medium text-ink shadow-2xs focus:border-primary focus:outline-none"
              >
                {bands.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <Button
              onClick={() => {
                apply(choice);
                setConfirmed(true);
              }}
            >
              Confirm spelling band
            </Button>
          </div>
          {confirmed && (
            <p role="status" className="text-sm text-success">
              Spelling practice is set to {choice}.{' '}
              <ButtonLink href="/spelling" size="sm" variant="ghost">
                Open Spelling Studio
              </ButtonLink>
            </p>
          )}
          <Button variant="ghost" size="sm" onClick={() => start(active)}>
            Start another spelling sample
          </Button>
        </div>
      )}
    </Panel>
  );
}
