# ReadUp web

Next.js app for ReadUp.

Setup, scripts and deployment are described in the [root README](../../README.md). Copy `.env.example` to `.env.local` before running `pnpm dev` from the repository root.

## Reading routes

| Route | Source and behavior |
|---|---|
| `/read` | Sample or personal plain text, full-page reading, paragraph focus and shared text size. |
| `/read?passage=<id>` | Fetches a published library passage and can open the same passage in timed practice. |
| `/learn` | Bundled lessons, optional word and story audio, comprehension feedback and local completion. |
| `/games` | Word match and Sentence builder, three rounds, local personal best per game. |

The implementation is in `src/features/reading-room/`. Run `pnpm --filter @readup/web test` for web unit tests and `pnpm test:e2e:web` from the monorepo root for Chromium journeys. Browser checks use the project's Playwright Chromium installation. The [phase index](../../plan/README.md) links the route behavior to acceptance checks.
