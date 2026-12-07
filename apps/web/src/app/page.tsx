import { ArrowRight, BookMarked, Brain, Gauge, Target } from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/layout/logo';
import { ButtonLink } from '@/components/ui/button';

const PILLARS = [
  {
    icon: Gauge,
    title: 'Measure honestly',
    body: 'Read at your own pace with the clock running. ReadUp reports the speed you actually read at, not the speed a slider was set to.',
  },
  {
    icon: Brain,
    title: 'Prove you understood',
    body: 'Every passage ends with a short quiz. Your Effective Reading Rate counts only the words you understood.',
  },
  {
    icon: Target,
    title: 'Know the next step',
    body: 'After each session you get one clear instruction: slow down, speed up, or move to the next level.',
  },
  {
    icon: BookMarked,
    title: 'Grow your vocabulary',
    body: 'Tap any underlined word for its meaning, save it, and review it with spaced repetition until it sticks.',
  },
];

const STEPS = [
  ['01', 'Pick a passage', 'Four levels from A1 to C2, each with a curated library.'],
  ['02', 'Read', 'Measure your speed, or train with a pacer or flash mode.'],
  ['03', 'Answer', 'Three to five questions with explanations.'],
  ['04', 'Improve', 'WPM, comprehension and ERR, plus your next target.'],
];

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-8">
        <Logo />
        <ButtonLink href="/dashboard" size="sm">
          Open ReadUp
        </ButtonLink>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-16 md:grid-cols-[1.4fr_1fr] md:px-8 md:pt-24">
          <div className="flex flex-col gap-8">
            <span className="label text-primary">English reading trainer</span>
            <h1 className="font-serif text-5xl leading-[1.05] text-ink md:text-7xl">
              Read faster.
              <br />
              <span className="text-primary">Understand more.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-ink-muted">
              ReadUp is a training gym for English reading. Each session measures how fast you read and how much you
              understood, then tells you exactly what to practise next.
            </p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/dashboard" size="lg">
                Start training <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/library" variant="secondary" size="lg">
                Browse the library
              </ButtonLink>
              <ButtonLink href="/explore" variant="ghost" size="lg">
                Explore levels
              </ButtonLink>
            </div>
          </div>

          <figure aria-label="Example session result" className="ambient-glow flex flex-col gap-6 self-center bg-surface-low p-8">
            <span className="label">Session result</span>
            <div className="grid grid-cols-3 gap-4">
              {[
                ['212', 'WPM'],
                ['80%', 'Comprehension'],
                ['170', 'ERR'],
              ].map(([value, label]) => (
                <div key={label} className="flex flex-col gap-1">
                  <span className="font-serif text-4xl text-ink">{value}</span>
                  <span className="label text-[0.6rem]">{label}</span>
                </div>
              ))}
            </div>
            <figcaption className="bg-surface-high p-4 text-sm leading-relaxed text-ink">
              <span className="label mb-2 block text-primary">Next step</span>
              Strong understanding at 80%. Push your training pace to 230 WPM.
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="untimed-title" className="mx-auto max-w-6xl px-4 pb-16 md:px-8">
          <h2 id="untimed-title" className="mb-6 font-serif text-4xl">Read at your own pace</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['/path', 'Learning path', 'Pick your available minutes and focus strand for a clear next step.'],
              ['/learn', 'First reading lessons', 'Blend the sounds in a word, then find it in a short story.'],
              ['/read', 'Reading room', 'Bring your own text or try a sample. Read one paragraph at a time.'],
              ['/books', 'Chapter books', 'Track multi-chapter reads with spoiler-safe recaps and places held.'],
              ['/fluency', 'Fluency studio', 'Practise phrase-grouped rereading, unseen transfers, and private voice playback.'],
              ['/comprehension', 'Comprehension lab', 'Order events, draft & revise summaries, compare sources, and read schedules.'],
              ['/spelling', 'Spelling studio', 'Practise sound boxes, patterns, dictation, and proofreading at your own band.'],
              ['/games', 'Reading games', 'Match a meaning to a word or piece a sentence together.'],
            ].map(([href, title, description]) => (
              <article key={href} className="space-y-3 bg-surface-low p-6">
                <h3 className="font-serif text-2xl"><Link href={href} className="text-primary underline-offset-4 hover:underline">{title}</Link></h3>
                <p className="text-sm leading-relaxed text-ink-muted">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-surface-lowest">
          <div className="mx-auto grid max-w-6xl gap-px px-4 py-20 sm:grid-cols-2 md:px-8 lg:grid-cols-4">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <article key={title} className="flex flex-col gap-4 bg-surface-low p-6">
                <Icon className="size-6 text-primary" aria-hidden />
                <h2 className="font-serif text-2xl text-ink">{title}</h2>
                <p className="text-sm leading-relaxed text-ink-muted">{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20 md:px-8">
          <h2 className="mb-10 font-serif text-4xl text-ink">How a session works</h2>
          <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([number, title, body]) => (
              <li key={number} className="flex flex-col gap-2">
                <span className="font-serif text-5xl text-primary">{number}</span>
                <h3 className="label text-ink">{title}</h3>
                <p className="text-sm leading-relaxed text-ink-muted">{body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14">
            <ButtonLink href="/library" size="lg">
              Try a passage now
            </ButtonLink>
          </div>
        </section>
      </main>

      <footer className="bg-surface-lowest px-4 py-8 text-center text-xs text-ink-subtle">
        ReadUp: speed means nothing without understanding.
      </footer>
    </div>
  );
}
