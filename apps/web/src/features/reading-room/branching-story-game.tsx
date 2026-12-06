'use client';

import { ArrowRight, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Panel } from '@/components/ui/data';
import { focusHeading } from './focus-heading';
import { ADVENTURE_STORIES, type AdventureStory } from './game-packs';

function AdventureRun({ story }: { story: AdventureStory }) {
  const [path, setPath] = useState<string[]>([story.entrySceneId]);
  const [endingsSeen, setEndingsSeen] = useState<string[]>([]);

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const currentSceneId = path[path.length - 1]!;
  const prevSceneIdRef = useRef(currentSceneId);
  const scene = story.scenes[currentSceneId]!;
  const isEnding = scene.choices.length === 0;
  const totalEndings = Object.values(story.scenes).filter((s) => s.choices.length === 0).length;

  useEffect(() => {
    if (prevSceneIdRef.current !== currentSceneId) {
      prevSceneIdRef.current = currentSceneId;
      focusHeading(headingRef.current);
    }
  }, [currentSceneId]);

  const choose = (nextSceneId: string) => {
    const nextPath = [...path, nextSceneId];
    setPath(nextPath);
    const target = story.scenes[nextSceneId];
    if (target && target.choices.length === 0 && !endingsSeen.includes(target.id)) {
      setEndingsSeen((prev) => [...prev, target.id]);
    }
  };

  const rewindTo = (pathIndex: number) => {
    setPath(path.slice(0, pathIndex + 1));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="label text-primary">{story.band} · Reading adventure</span>
          <h3 ref={headingRef} tabIndex={-1} className="mt-1 font-serif text-2xl text-ink">
            {scene.title}
          </h3>
        </div>
        <span className="label">
          Endings explored: {endingsSeen.length} of {totalEndings}
        </span>
      </div>

      <p className="font-serif text-xl leading-relaxed text-ink">{scene.text}</p>

      {scene.clueNote && (
        <p className="bg-surface-mid px-4 py-3 text-sm text-ink-muted">{scene.clueNote}</p>
      )}

      {!isEnding ? (
        <div className="flex flex-col gap-3">
          {scene.choices.map((choice) => (
            <Button
              key={choice.nextSceneId}
              variant="secondary"
              className="justify-between text-left"
              onClick={() => choose(choice.nextSceneId)}
            >
              <span>{choice.label}</span>
              <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden />
            </Button>
          ))}
        </div>
      ) : (
        <div className="space-y-4 bg-surface-mid p-5">
          <span className="label text-success">Story ending reached</span>
          <p className="text-sm text-ink-muted">{scene.endingSummary}</p>
          <p className="text-xs text-ink-subtle">
            Choices explore different interpretations with zero score penalty. Rewind any step below to see another path.
          </p>
        </div>
      )}

      {path.length > 1 && (
        <div className="space-y-2 border-t border-surface-high pt-4">
          <span className="label block">Your path (click a scene to rewind)</span>
          <div className="flex flex-wrap items-center gap-2">
            {path.map((sceneId, idx) => {
              const s = story.scenes[sceneId];
              const isCurrent = idx === path.length - 1;
              return (
                <Button
                  key={`${sceneId}-${idx}`}
                  size="sm"
                  variant={isCurrent ? 'primary' : 'ghost'}
                  disabled={isCurrent}
                  onClick={() => rewindTo(idx)}
                >
                  {idx > 0 && <RotateCcw className="size-3" aria-hidden />}
                  {s?.title ?? sceneId}
                </Button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function BranchingStoryGame({ onExit }: { onExit: () => void }) {
  const [storyIndex, setStoryIndex] = useState(0);
  const story = ADVENTURE_STORIES[storyIndex]!;

  return (
    <Panel className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="label">Choose-your-path reading</span>
        <div className="flex flex-wrap gap-2">
          {ADVENTURE_STORIES.map((s, idx) => (
            <Button
              key={s.id}
              size="sm"
              variant={idx === storyIndex ? 'primary' : 'secondary'}
              onClick={() => setStoryIndex(idx)}
            >
              {s.title}
            </Button>
          ))}
        </div>
      </div>

      <AdventureRun key={story.id} story={story} />

      <div className="flex flex-wrap gap-3 border-t border-surface-high pt-4">
        <Button variant="ghost" size="sm" onClick={onExit}>
          Choose a game
        </Button>
      </div>
    </Panel>
  );
}

