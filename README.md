# ReadUp

<p>
  <img src="apps/web/public/logo-full.png" alt="ReadUp" width="210" />
</p>

[Roadmap implementation review and outstanding work](docs/IMPLEMENTATION_REVIEW.md)

ReadUp is a training gym for English reading. Each session measures how fast you read **and** how
much you understood, then tells you exactly what to practise next.

- **Read freely** in the reading room. Paste personal text or use **Read untimed** on a library card.
- **Learn a first word** with six guided sound, sentence and story lessons, optional spoken models and retryable comprehension checks.
- **Play** Word match and Sentence builder in three-round games. This browser remembers lesson completions and personal bests.
- **Measure** your real reading speed (self-paced, the clock stops when you pause).
- **Train** with a Pacer highlight, Flash mode or Scroll mode at a target speed.
- **Prove** understanding with a short quiz; the headline metric is the Effective Reading Rate
  (WPM x comprehension).
- **Improve** with one clear recommendation after every session, streaks, progress charts and a
  spaced-repetition vocabulary built from words you tapped while reading.

The [proposed product roadmap](plan/reading-roadmap/README.md) contains separate phase and feature specifications for future work, including the [Spelling Studio](plan/reading-roadmap/features/4.1-spelling-studio.md) and a [level-by-level curriculum](plan/reading-roadmap/curriculum.md).

The [phase plan](plan/README.md) includes pseudocode, behavior examples and a [verification record](plan/04-verification.md).

Product requirements and acceptance tests: [`docs/REQUIREMENTS.md`](docs/REQUIREMENTS.md).

## Stack

| Part | Technology |
|---|---|
| Web (`apps/web`) | Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS 4, TanStack Query, Firebase JS SDK |
| API (`apps/api`) | NestJS 11, Firebase Admin SDK (Firestore and Auth), class-validator, Swagger |
| Shared (`packages/*`) | `@readup/reading-engine` (pure reading logic), `@readup/types` (API contract) |
| Data | Cloud Firestore; Firebase Authentication with guest, email and Google sign-in |
| Tooling | pnpm workspaces, Turborepo, Jest, Firebase Emulator Suite |

The browser never talks to Firestore directly (the security rules deny it). It signs in with
Firebase Auth and calls the API with the ID token; the API owns grading, timing checks and
analytics, so timed quiz answers stay on the server until submission. The beginner lessons use client-side answer keys for immediate teaching feedback.

## Quick start (no Firebase account needed)

Requirements: Node 20 or newer, pnpm 8, and Java 11 or newer for the Firestore emulator.

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

pnpm dev         # starts emulators, seeds data, API (http://localhost:3001/api), and web (http://localhost:3000)
```

The local project id is `demo-readup`, which the emulators run entirely offline. Emulator data is
saved to `.firebase-data/` when you stop `pnpm emulators` with Ctrl+C, and loaded on the next start.

API documentation: http://localhost:3001/api/docs

## Learners and administrators

Each browser gets a guest profile. Open **Account** and choose **Create account** to link Google or email and password to the same learner ID and retain server-saved progress. Use **Sign in** with the same method on another device. Password reset, email verification and sign-out are available on the Account page. Enable Anonymous, Email/Password and Google in Firebase Authentication for production.

To open the content tools, copy your learner ID from the Profile page and run:

```bash
pnpm make-admin <learner-id>
```

Reload the app and an **Admin** link appears. From there you can write passages (difficulty is
analysed as you type), manage quizzes and edit the dictionary.

## Scripts

Run from the repository root.

| Command | What it does |
|---|---|
| `pnpm dev` | Builds shared packages, starts local emulators if needed, seeds the library and runs API and web |
| `pnpm emulators` | Starts the Firebase Auth and Firestore emulators |
| `pnpm seed` | Loads the passage library and dictionary (idempotent) |
| `pnpm make-admin <id>` | Gives a learner the administrator role |
| `pnpm build` | Production build of every package |
| `pnpm lint` | ESLint for API and web |
| `pnpm type-check` | TypeScript checks for every package |
| `pnpm test` | Unit tests (engine, API, web) |
| `pnpm test:e2e` | API end-to-end tests on throwaway emulators |
| `pnpm test:e2e:web` | Playwright browser end-to-end tests for `@readup/web` |

`pnpm test:e2e` starts its own emulators, so stop `pnpm emulators` first. To run the end-to-end
tests against emulators that are already running, use `pnpm --filter @readup/api test:e2e`.

## Project layout

```
apps/
  api/            NestJS API
    src/
      common/       guards, decorators, error filter, id validation
      repositories/ Firestore access for passages, sessions and the dictionary
      users/ passages/ practice/ progress/ vocabulary/ admin/ health/
      seed/         seed data, seed and make-admin scripts
    test/           end-to-end tests
  web/            Next.js app
    src/
      app/          routes (server components that set metadata and guard access)
      features/     one folder per area: practice, library, progress, vocabulary, admin...
      components/   UI primitives, charts, layout
      lib/          API client, Firebase client, formatting
packages/
  reading-engine/ text analysis, WPM and ERR, recommendations, streaks, spaced repetition
  types/          request and response types shared by API and web
docs/             requirements
firebase.json     emulator ports; firestore.rules and firestore.indexes.json for deployment
```

## Going live on Firebase

1. **Create a Firebase project.** In the console enable *Authentication, Sign-in method,
   Anonymous, Email/Password and Google*, and create a Firestore database in production mode.
2. **Deploy rules and indexes:** `npx firebase deploy --only firestore:rules,firestore:indexes --project <project-id>`.
3. **API** (any Node host, for example Render, Railway, Fly.io or Cloud Run):
   - Build with `pnpm install && pnpm --filter @readup/api... build`, start with `node apps/api/dist/main.js`.
   - Environment: `NODE_ENV=production`, `PORT`, `WEB_ORIGIN` (your web URL), `FIREBASE_PROJECT_ID`,
     and a service account as `FIREBASE_CLIENT_EMAIL` plus `FIREBASE_PRIVATE_KEY` (or
     `GOOGLE_APPLICATION_CREDENTIALS`). Do not set the emulator variables.
   - Health check path: `/api/health`.
4. **Web** (for example Vercel with the root directory `apps/web`): set `NEXT_PUBLIC_API_URL` and the
   `NEXT_PUBLIC_FIREBASE_*` values from *Project settings, Your apps*. Do not set
   `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST`.
5. **Content:** with the production API environment loaded, run `SEED_CONFIRM=<project-id> pnpm seed`.
   The seed refuses to touch a live project without that confirmation.

## Known limits

These are deliberate for the current scale and easy to change when needed:

- The library and dictionary are filtered in memory on the API (fine for hundreds of passages).
- Progress analytics read at most the latest 1 000 sessions per learner.
- Rate limiting is in memory, so limits apply per API instance.
- Guest profiles live in one browser until linked. Private text and other device-only records stay in the browser. Signing in to an existing account switches profiles.
