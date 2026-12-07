import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  Compass,
  Eye,
  FileText,
  Gamepad2,
  Gauge,
  GraduationCap,
  Layers,
  Mic,
  PenTool,
  ShieldCheck,
  Sparkles,
  Target,
  Volume2,
  WifiOff,
} from 'lucide-react';
import Link from 'next/link';
import { Logo, ReadUpMark } from '@/components/layout/logo';
import { ButtonLink } from '@/components/ui/button';

const BANDS = [
  ['Foundations', 'Print & CVC'],
  ['A1', 'Starter'],
  ['A2', 'Basic'],
  ['B1', 'Intermediate'],
  ['B2', 'Upper-Int.'],
  ['C1', 'Advanced'],
  ['C2', 'Mastery'],
] as const;

const PILLARS = [
  {
    icon: Gauge,
    title: 'Measure honestly',
    body: 'Read at your own pace with an active timer. ReadUp records the speed you actually read at, never an arbitrary slider.',
  },
  {
    icon: Brain,
    title: 'Prove you understood',
    body: 'Every session ends with grounded comprehension checks. Effective Reading Rate counts only understood words.',
  },
  {
    icon: Target,
    title: 'Know the next step',
    body: 'Receive clear evidence-backed guidance after every read: slow down, hold steady, speed up, or move up a level.',
  },
  {
    icon: BookMarked,
    title: 'Grow vocabulary',
    body: 'Tap underlined words in context for definitions, save them cleanly, and schedule spaced-repetition recall.',
  },
] as const;

const WORKSHOPS = [
  {
    href: '/path',
    title: 'Learning path',
    tag: 'Adaptive daily plan',
    icon: Compass,
    description: 'Pick your available minutes and focus strand for a calibrated next-step sequence.',
  },
  {
    href: '/learn',
    title: 'First reading lessons',
    tag: 'Decoding · Phase 2',
    icon: GraduationCap,
    description: 'Blend sounds, reveal decodable stories line by line, and practise exception words.',
  },
  {
    href: '/read',
    title: 'Reading room',
    tag: 'Untimed focus',
    icon: FileText,
    description: 'Paste your own article or import UTF-8 text. Read paragraph by paragraph with audio and notes.',
  },
  {
    href: '/books',
    title: 'Chapter books',
    tag: 'Long-form serials',
    icon: BookOpen,
    description: 'Track multi-chapter reads offline with spoiler-safe recaps and automatic place saving.',
  },
  {
    href: '/fluency',
    title: 'Fluency studio',
    tag: 'Pacing & voice',
    icon: Mic,
    description: 'Practise phrase-grouped rereading, unseen transfer checks, and private on-device playback.',
  },
  {
    href: '/comprehension',
    title: 'Comprehension lab',
    tag: '6 reasoning modes',
    icon: Layers,
    description: 'Cite evidence lines, order sequences, revise summaries, compare sources, and read timetables.',
  },
  {
    href: '/spelling',
    title: 'Spelling studio',
    tag: 'Foundations–C2',
    icon: PenTool,
    description: 'Build sound boxes, type pattern dictations, proofread realistic notes, and fix recurring misses.',
  },
  {
    href: '/games',
    title: 'Reading games',
    tag: 'Interactive mastery',
    icon: Gamepad2,
    description: 'Play word match, sentence builder, word ladders, story detective, and branching adventures.',
  },
] as const;

const CAPABILITIES = [
  {
    icon: Eye,
    title: 'Zero timer anxiety in Measure',
    body: 'Read naturally while the active clock stays quiet, then inspect WPM alongside your comprehension score.',
  },
  {
    icon: WifiOff,
    title: 'Offline chapter continuity',
    body: 'Download graded books locally with version tracking and keep chapter spoilers hidden until confirmed.',
  },
  {
    icon: Sparkles,
    title: 'Accessible reading typography',
    body: 'Switch seamlessly between Literata, Source Serif, Atkinson Hyperlegible, and monospace with custom spacing.',
  },
  {
    icon: ShieldCheck,
    title: 'Separate decoding & spelling',
    body: 'Missing a spelling keeps reading recognition credit intact while scheduling targeted written review.',
  },
  {
    icon: Layers,
    title: 'Grounded evidence checks',
    body: 'Comprehension labs verify the exact sentence or table cell that proves your answer before advancing.',
  },
  {
    icon: Volume2,
    title: 'Local speech with written fallback',
    body: 'Hear lines read aloud cleanly via browser voices, with clear fallback guidance when offline voices are absent.',
  },
] as const;

const STEPS = [
  ['01', 'Pick a passage', 'Seven CEFR bands from Foundations through C2, plus pasted personal texts and chapter books.'],
  ['02', 'Read with focus', 'Measure your baseline speed first, then train steady eye movement with Pacer, Flash, or Auto-Scroll.'],
  ['03', 'Check meaning', 'Answer grounded comprehension questions with clear feedback explaining every correct response.'],
  ['04', 'Track true ERR', 'Inspect WPM, comprehension, Effective Reading Rate trends, and your calibrated next target.'],
] as const;

const FAQS = [
  {
    q: 'What is Effective Reading Rate (ERR)?',
    a: 'ERR multiplies your reading speed (WPM) by your quiz comprehension percentage. Reading at 250 WPM with 80% understanding yields 200 ERR — rewarding real understanding over empty skimming.',
  },
  {
    q: 'Can reading and spelling use different levels?',
    a: 'Yes. Spelling Studio and Level Atlas track your spelling band independently from your reading level so strong readers can target specific spelling patterns without lowering their reading material.',
  },
  {
    q: 'How do paced modes and pace suggestions stay honest?',
    a: 'Pace advice separates self-paced Measure reads from guided Pacer, Flash, or Scroll runs. Increases (+10 WPM) are suggested only after three comparable baseline reads stay at or above 80% comprehension.',
  },
  {
    q: 'Can I practise with my own articles or read offline?',
    a: 'Yes. Reading Room accepts pasted articles and UTF-8 text files privately on your device with paragraph focus, bookmarks, and notes. Chapter Books also support offline downloads.',
  },
] as const;

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      {/* Top sticky navigation */}
      <header className="sticky top-0 z-40 border-b border-outline bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-15 w-full max-w-6xl items-center justify-between gap-4 px-4 md:px-8">
          <Logo />
          <nav aria-label="Landing navigation" className="hidden items-center gap-7 md:flex">
            <a href="#platform" className="text-sm font-medium text-ink-muted transition-colors hover:text-ink">
              Platform
            </a>
            <a href="#workshops" className="text-sm font-medium text-ink-muted transition-colors hover:text-ink">
              Workshops
            </a>
            <Link href="/library" className="text-sm font-medium text-ink-muted transition-colors hover:text-ink">
              Library
            </Link>
            <Link href="/explore" className="text-sm font-medium text-ink-muted transition-colors hover:text-ink">
              Levels
            </Link>
            <a href="#how-it-works" className="text-sm font-medium text-ink-muted transition-colors hover:text-ink">
              Workflow
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <ButtonLink href="/account" variant="ghost" size="sm">
              Account
            </ButtonLink>
            <ButtonLink href="/dashboard" size="sm">
              Open ReadUp
            </ButtonLink>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Centered Reference-Style Hero with Crisp Dot Wings */}
        <section className="relative overflow-hidden border-b border-outline bg-white">
          <div
            aria-hidden
            className="hero-dot-field pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_48%_60%_at_50%_50%,transparent_25%,#000_100%)]"
          />
          <div className="relative mx-auto flex max-w-4xl flex-col items-center px-4 pb-20 pt-16 text-center md:px-8 md:pb-24 md:pt-24">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-outline bg-surface-lowest px-3.5 py-1 text-xs font-medium text-ink-muted shadow-2xs">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden />
              English Reading Studio · Foundations to C2
            </span>
            <h1 className="font-serif text-5xl font-normal leading-[1.05] tracking-[-0.03em] text-ink sm:text-6xl md:text-7xl">
              Read faster.
              <br />
              <span className="text-ink-muted">Understand more.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-muted md:text-lg">
              ReadUp is a calm, evidence-driven training platform for English reading. Measure your true speed, verify comprehension, and know your exact next step.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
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
        </section>

        {/* Clean Level Strip */}
        <section aria-label="Proficiency coverage" className="border-b border-outline bg-white">
          <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
            <p className="mb-5 text-center text-xs font-medium text-ink-subtle">
              Built for every learner stage from first decoding through advanced academic reading
            </p>
            <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4 lg:grid-cols-7">
              {BANDS.map(([code, name]) => (
                <div
                  key={code}
                  className="flex flex-col items-center justify-center rounded-lg border border-outline/80 bg-surface-lowest px-3 py-2.5"
                >
                  <span className="text-sm font-semibold tracking-tight text-ink">{code}</span>
                  <span className="text-[0.68rem] text-ink-subtle">{name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Reference Bento Section 1: Everything your reading runs on */}
        <section id="platform" className="border-b border-outline bg-surface-lowest">
          <div className="mx-auto max-w-6xl px-4 py-20 md:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="font-serif text-4xl font-normal tracking-[-0.025em] text-ink md:text-5xl">
                Everything your reading runs on.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted md:text-base">
                Speed means nothing without understanding. Every feature connects speed, comprehension, decoding, and vocabulary into one measured loop.
              </p>
            </div>

            <div className="grid divide-y divide-outline overflow-hidden rounded-2xl border border-outline bg-white shadow-2xs sm:grid-cols-2 sm:divide-x lg:grid-cols-4 lg:divide-y-0">
              {PILLARS.map(({ icon: Icon, title, body }) => (
                <article key={title} className="flex flex-col gap-3 p-7">
                  <span className="inline-flex size-9 items-center justify-center rounded-lg border border-outline bg-surface-lowest text-ink">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <h3 className="mt-1 font-sans text-base font-semibold tracking-tight text-ink">{title}</h3>
                  <p className="text-sm leading-relaxed text-ink-muted">{body}</p>
                </article>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <ButtonLink href="/library" variant="primary" size="md">
                Explore the library
              </ButtonLink>
            </div>
          </div>
        </section>

        {/* Showcase Frame 1: Product Window Preview with Pastel Aura */}
        <section className="border-b border-outline bg-white">
          <div className="mx-auto max-w-6xl px-4 py-20 md:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="font-serif text-4xl font-normal tracking-[-0.025em] text-ink md:text-5xl">
                Turn reading practice into measurable fluency.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted md:text-base">
                Look up unfamiliar words while reading, complete grounded quizzes, and get calibrated target adjustments backed by real session history.
              </p>
            </div>

            <div className="showcase-aura rounded-3xl border border-outline p-4 md:p-8">
              <figure
                aria-label="Example session result"
                className="mx-auto overflow-hidden rounded-2xl border border-outline bg-white shadow-[0_18px_45px_-20px_rgba(9,9,11,0.18)]"
              >
                {/* Browser-style sub-navigation bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline bg-surface-lowest px-5 py-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-ink">
                    <ReadUpMark className="size-4" />
                    <span className="size-1.5 rounded-full bg-success" aria-hidden />
                    <span>Measure · Intermediate (B2)</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-ink-subtle">
                    <span className="rounded-md border border-outline bg-white px-2.5 py-0.5 font-medium text-ink">
                      Result summary
                    </span>
                    <span className="px-2 py-0.5">Review answers</span>
                    <span className="px-2 py-0.5">Saved words</span>
                  </div>
                </div>

                <div className="grid gap-8 p-6 md:grid-cols-[1.15fr_1fr] md:p-8">
                  <div className="flex flex-col justify-between gap-6">
                    <div>
                      <span className="label text-primary">Passage excerpt</span>
                      <h3 className="mt-2 font-sans text-2xl font-semibold tracking-tight text-ink">
                        How Maps Shaped Our World
                      </h3>
                      <p className="mt-4 rounded-xl border border-outline bg-surface-lowest p-5 font-serif text-base leading-relaxed text-ink">
                        “Early{' '}
                        <span className="border-b-2 border-primary/50 bg-indigo-50 px-1 font-medium text-primary">
                          cartography
                        </span>{' '}
                        did not merely trace coastlines; it recorded what travellers valued enough to measure across oceans and trade routes.”
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-outline bg-white px-4 py-3 text-xs">
                      <span className="text-ink-muted">
                        Saved to Vocabulary: <strong className="text-ink">cartography</strong> (noun)
                      </span>
                      <span className="font-medium text-success">Next review in 3 days</span>
                    </div>
                  </div>

                  <div className="flex flex-col justify-between gap-4 rounded-xl border border-outline bg-surface-lowest p-5">
                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { value: '212', label: 'WPM', accent: false },
                        { value: '80%', label: 'Comprehension', accent: false },
                        { value: '170', label: 'ERR', accent: true },
                      ].map((metric) => (
                        <div
                          key={metric.label}
                          className={
                            metric.accent
                              ? 'flex flex-col gap-1 rounded-lg border border-indigo-200 bg-white p-3 shadow-2xs'
                              : 'flex flex-col gap-1 rounded-lg border border-outline bg-white p-3'
                          }
                        >
                          <span
                            className={`font-sans text-2xl font-bold leading-none tracking-tight tabular-nums ${
                              metric.accent ? 'text-primary' : 'text-ink'
                            }`}
                          >
                            {metric.value}
                          </span>
                          <span className="label mt-1 text-[0.6rem]">{metric.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 rounded-lg border border-outline bg-white p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ink">Effective understanding ratio</span>
                        <span className="font-semibold tabular-nums text-primary">170 / 212 WPM</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-mid">
                        <div className="h-full w-[80%] rounded-full bg-[#111827]" />
                      </div>
                    </div>

                    <figcaption className="rounded-lg border border-outline bg-white p-4 text-sm leading-relaxed text-ink">
                      <span className="label mb-1 block text-primary">Next step</span>
                      Strong understanding at 80%. Push your training pace to 230 WPM.
                    </figcaption>
                  </div>
                </div>
              </figure>
            </div>

            {/* Clean 3-Stat Line */}
            <div className="mt-10 grid divide-y divide-outline rounded-xl border border-outline bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                ['7 CEFR bands', 'Foundations through C2 placement, parallel multi-level texts, and graded library passages.'],
                ['4 practice modes', 'Measure naturally, train eye movement with Pacer, Flash chunks, or Auto-Scroll.'],
                ['8 connected studios', 'Decoding, Reading Room, Books, Fluency, Comprehension Lab, Spelling, Games, and Progress.'],
              ].map(([heading, copy]) => (
                <div key={heading} className="p-6">
                  <p className="font-sans text-sm font-semibold text-ink">{heading}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Showcase Frame 2: Read at your own pace (8 Workshops Joined Grid) */}
        <section id="workshops" aria-labelledby="untimed-title" className="border-b border-outline bg-surface-lowest">
          <div className="mx-auto max-w-6xl px-4 py-20 md:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 id="untimed-title" className="font-serif text-4xl font-normal tracking-[-0.025em] text-ink md:text-5xl">
                Read at your own pace
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted md:text-base">
                One workspace, every literacy strand. Switch cleanly between decoding, untimed reading, spelling practice, fluency, and reasoning labs.
              </p>
            </div>

            <div className="showcase-aura rounded-3xl border border-outline p-4 md:p-7">
              <div className="grid divide-y divide-outline overflow-hidden rounded-2xl border border-outline bg-white sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
                {WORKSHOPS.map(({ href, title, tag, icon: Icon, description }) => (
                  <article
                    key={href}
                    className="group relative flex flex-col justify-between gap-4 p-6 transition-colors hover:bg-surface-lowest"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex size-8 items-center justify-center rounded-lg border border-outline bg-surface-lowest text-ink transition-colors group-hover:border-ink/30">
                          <Icon className="size-4" aria-hidden />
                        </span>
                        <span className="rounded-full bg-surface-mid px-2 py-0.5 text-[0.65rem] font-medium text-ink-subtle">
                          {tag}
                        </span>
                      </div>
                      <h3 className="flex items-center justify-between font-sans text-base font-semibold tracking-tight text-ink">
                        <Link href={href} className="after:absolute after:inset-0 focus:outline-none">
                          {title}
                        </Link>
                        <ArrowUpRight
                          className="size-4 shrink-0 text-ink-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                          aria-hidden
                        />
                      </h3>
                      <p className="text-xs leading-relaxed text-ink-muted">{description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Minimalist 6-Cell Capabilities Grid ("Trust & clarity built in") */}
        <section className="border-b border-outline bg-white">
          <div className="mx-auto max-w-6xl px-4 py-20 md:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="font-serif text-4xl font-normal tracking-[-0.025em] text-ink md:text-5xl">
                Focus and clarity built-in.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted md:text-base">
                Designed to feel quiet, readable, and dependable on every browser and device.
              </p>
            </div>

            <div className="grid gap-px overflow-hidden rounded-2xl border border-outline bg-outline sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map(({ icon: Icon, title, body }) => (
                <div key={title} className="flex flex-col gap-2.5 bg-white p-7">
                  <Icon className="size-4 text-ink-subtle" aria-hidden />
                  <h3 className="font-sans text-sm font-semibold text-ink">{title}</h3>
                  <p className="text-xs leading-relaxed text-ink-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How a session works + Clean FAQ Accordion */}
        <section id="how-it-works" className="border-b border-outline bg-surface-lowest">
          <div className="mx-auto max-w-6xl px-4 py-20 md:px-8">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <h2 className="font-serif text-4xl font-normal tracking-[-0.025em] text-ink md:text-5xl">
                How a session works
              </h2>
              <p className="mt-3 text-sm text-ink-muted md:text-base">
                Four quiet steps from choosing a level to knowing your real Effective Reading Rate.
              </p>
            </div>

            <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map(([number, title, body]) => (
                <li
                  key={number}
                  className="flex flex-col gap-2.5 rounded-xl border border-outline bg-white p-6 shadow-2xs"
                >
                  <span className="font-mono text-xs font-semibold text-primary">{number}</span>
                  <h3 className="font-sans text-base font-semibold tracking-tight text-ink">{title}</h3>
                  <p className="text-xs leading-relaxed text-ink-muted">{body}</p>
                </li>
              ))}
            </ol>

            {/* Clean expandable FAQ section inspired by reference bottom accordion */}
            <div className="mt-20 grid gap-10 border-t border-outline pt-16 lg:grid-cols-[0.8fr_1.4fr]">
              <div>
                <h2 className="font-serif text-3xl font-normal tracking-[-0.025em] text-ink">FAQs</h2>
                <p className="mt-2 text-sm text-ink-muted">
                  How speed measurement, pacing guidance, and spelling tracking work together.
                </p>
              </div>
              <div className="divide-y divide-outline rounded-2xl border border-outline bg-white">
                {FAQS.map((item) => (
                  <details key={item.q} className="group p-5">
                    <summary className="flex items-center justify-between gap-4 font-sans text-sm font-semibold text-ink list-none">
                      <span>{item.q}</span>
                      <ChevronDown className="size-4 shrink-0 text-ink-subtle transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Atmospheric Bottom Banner & Crisp White Floating Footer */}
        <section className="showcase-aura px-4 pb-10 pt-20 md:px-8">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto mb-14 flex max-w-2xl flex-col items-center text-center">
              <h2 className="font-serif text-4xl font-normal tracking-[-0.03em] text-ink md:text-5xl">
                Own your reading pace
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted md:text-base">
                Start with a short baseline passage or explore all seven levels before signing in.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <ButtonLink href="/library" size="lg">
                  Try a passage now
                </ButtonLink>
                <ButtonLink href="/explore" variant="secondary" size="lg">
                  Try quick sampler
                </ButtonLink>
              </div>
            </div>

            <footer className="rounded-2xl border border-outline bg-white p-8 shadow-sm md:p-10">
              <div className="grid gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
                <div className="space-y-3">
                  <Logo size="lg" />
                  <p className="max-w-xs text-xs leading-relaxed text-ink-muted">
                    Speed means nothing without understanding. Measure true reading rate across all eight literacy phases.
                  </p>
                </div>
                <div className="space-y-2.5 text-xs">
                  <span className="label block">Core</span>
                  <ul className="space-y-2 text-ink-muted">
                    <li><Link href="/dashboard" className="hover:text-ink">Today</Link></li>
                    <li><Link href="/path" className="hover:text-ink">Learning Path</Link></li>
                    <li><Link href="/library" className="hover:text-ink">Library</Link></li>
                    <li><Link href="/progress" className="hover:text-ink">Progress</Link></li>
                  </ul>
                </div>
                <div className="space-y-2.5 text-xs">
                  <span className="label block">Reading</span>
                  <ul className="space-y-2 text-ink-muted">
                    <li><Link href="/learn" className="hover:text-ink">Lessons</Link></li>
                    <li><Link href="/read" className="hover:text-ink">Personal Reader</Link></li>
                    <li><Link href="/books" className="hover:text-ink">Chapter Books</Link></li>
                    <li><Link href="/fluency" className="hover:text-ink">Fluency Studio</Link></li>
                  </ul>
                </div>
                <div className="space-y-2.5 text-xs">
                  <span className="label block">Workshops</span>
                  <ul className="space-y-2 text-ink-muted">
                    <li><Link href="/comprehension" className="hover:text-ink">Comprehension Lab</Link></li>
                    <li><Link href="/spelling" className="hover:text-ink">Spelling Practice</Link></li>
                    <li><Link href="/games" className="hover:text-ink">Reading Games</Link></li>
                    <li><Link href="/vocabulary" className="hover:text-ink">Vocabulary</Link></li>
                  </ul>
                </div>
              </div>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-outline pt-6 text-xs text-ink-subtle">
                <span>ReadUp — English reading speed &amp; comprehension studio</span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-3.5 text-success" aria-hidden />
                  Foundations to C2 ready
                </span>
              </div>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
