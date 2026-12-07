'use client';

import { useEffect, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { PageHeader, Panel } from '@/components/ui/data';
import { focusHeading } from './focus-heading';
import { WordWork } from './word-work';
import { PrintTracking } from './print-tracking';
import { DecodableStoryPanel, IrregularWordPanel } from './decoding-studio';
import { useDeviceBest } from './device-record';
import { LESSONS, type Lesson } from './lessons';

function LessonChoice({
  lesson,
  index,
  open,
}: {
  lesson: Lesson;
  index: number;
  open: () => void;
}) {
  const { best } = useDeviceBest(`lesson:${lesson.id}`, 1);
  return (
    <li>
      <button
        className="flex h-full w-full flex-col items-start gap-2 rounded-xl border border-outline/85 bg-surface-low p-5 text-left shadow-[0_1px_2px_rgba(20,25,35,0.04)] transition-all hover:border-primary/40 hover:bg-surface-mid/50 hover:shadow-md"
        onClick={open}
      >
        <span className="label">
          Lesson {index + 1}
          {best === 1 && ' · Completed'}
        </span>
        <span className="font-serif text-3xl capitalize">{lesson.word}</span>
        <span className="text-sm text-ink-muted">{lesson.meaning}</span>
      </button>
    </li>
  );
}

function Listen({ text, label }: { text: string; label: string }) {
  const [message, setMessage] = useState('');
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  function listen() {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      setMessage('Audio is unavailable in this browser. You can keep reading the text.');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en';
    utterance.rate = 0.8;
    utterance.onerror = (event) => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        setMessage('Audio could not play. You can keep reading the text.');
      }
    };
    setMessage('');
    window.speechSynthesis.speak(utterance);
  }
  return (
    <div>
      <Button variant="secondary" onClick={listen}>
        {label}
      </Button>
      <p role="status" className="text-sm text-ink-muted">
        {message}
      </p>
    </div>
  );
}

function GuidedLesson({ lesson, next }: { lesson: Lesson; next?: () => void }) {
  const [reading, setReading] = useState(false);
  const [selected, setSelected] = useState('');
  const { record } = useDeviceBest(`lesson:${lesson.id}`, 1);
  const correct = selected === lesson.answer;
  function answer(choice: string) {
    setSelected(choice);
    if (choice === lesson.answer) record(1);
  }
  return (
    <Panel className="max-w-3xl space-y-5">
      <h2 key={String(reading)} ref={focusHeading} tabIndex={-1} className="font-serif text-3xl">
        {reading ? 'Read the story' : 'Blend the sounds'}
      </h2>
      {reading ? (
        <>
          <p className="font-serif text-2xl leading-relaxed">
            {lesson.sentence} {lesson.story}
          </p>
          <Listen
            key="story"
            text={`${lesson.sentence} ${lesson.story} ${lesson.question}`}
            label="Hear the story and question"
          />
          <fieldset className="space-y-3">
            <legend className="mb-3 font-semibold">{lesson.question}</legend>
            <div className="flex flex-wrap gap-3">
              {lesson.choices.map((choice) => (
                <Button
                  key={choice}
                  variant="secondary"
                  disabled={correct}
                  onClick={() => answer(choice)}
                >
                  {choice}
                </Button>
              ))}
            </div>
          </fieldset>
          <p role="status" className="text-primary">
            {selected &&
              (correct ? `That's right. ${lesson.evidence}` : `Try again. ${lesson.hint}`)}
          </p>
          {correct ? (
            <div className="flex flex-wrap gap-3">
              {next ? (
                <Button onClick={next}>Next lesson</Button>
              ) : (
                <ButtonLink href="/games">Play a reading game</ButtonLink>
              )}
              <ButtonLink href="/read" variant="secondary">
                Open reading room
              </ButtonLink>
            </div>
          ) : (
            <Button
              variant="ghost"
              onClick={() => {
                setReading(false);
                setSelected('');
              }}
            >
              Review the sounds
            </Button>
          )}
        </>
      ) : (
        <>
          <div className="flex gap-2" aria-label={`Letter groups: ${lesson.parts.join(', ')}`}>
            {lesson.parts.map((part) => (
              <span
                key={part}
                className="bg-surface-high px-4 py-2 font-serif text-4xl text-primary"
              >
                {part}
              </span>
            ))}
          </div>
          <p className="leading-relaxed">{lesson.cue}</p>
          <p className="font-serif text-3xl">{lesson.word}</p>
          <p>
            {lesson.meaning}. <span className="italic">{lesson.sentence}</span>
          </p>
          <Listen
            key="word"
            text={`${lesson.word}. ${lesson.sentence}`}
            label="Hear the word and sentence"
          />
          <WordWork lesson={lesson} />
          <Button onClick={() => setReading(true)}>Read the story</Button>
        </>
      )}
    </Panel>
  );
}

export function FirstLessons() {
  const [index, setIndex] = useState<number | null>(null);
  const lesson = index === null ? null : LESSONS[index];
  return (
    <>
      <PageHeader
        title={
          lesson && index !== null
            ? `Lesson ${index + 1} · ${lesson.word}`
            : 'First reading lessons'
        }
        description={
          lesson
            ? undefined
            : 'Start with Mat or choose a familiar word. Blend its sounds, then read a short story. Completed lessons are marked on this device.'
        }
      />
      {lesson && index !== null ? (
        <>
          <GuidedLesson
            key={lesson.id}
            lesson={lesson}
            next={index + 1 < LESSONS.length ? () => setIndex(index + 1) : undefined}
          />
          <Button variant="ghost" onClick={() => setIndex(null)}>
            All lessons
          </Button>
        </>
      ) : (
        <div className="space-y-8">
          <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {LESSONS.map((item, i) => (
              <LessonChoice key={item.id} lesson={item} index={i} open={() => setIndex(i)} />
            ))}
          </ol>
          <PrintTracking />
          <DecodableStoryPanel />
          <IrregularWordPanel />
        </div>
      )}
    </>
  );
}
