# ReadUp — Product & Software Requirements (v2)

| | |
|---|---|
| **Status** | Approved for implementation |
| **Version** | 2.0 — 2026-11-11 |
| **Supersedes** | `srs.md`, `idea.md` §6–7, `IMPLEMENTATION_PLAN.md` module list |
| **Audience** | Engineers, reviewers, product owner |

This document is the single source of truth for *what* ReadUp does and *how we know it works*.
Architecture and setup live in [`ARCHITECTURE.md`](./ARCHITECTURE.md) and the root `README.md`.

---

## 1. Why a v2

The v1 plan described a good product, but the first implementation had gaps that made the
core promise — *"read faster without losing understanding"* — untestable:

| v1 problem | Consequence | v2 decision |
|---|---|---|
| The practice screen auto-advanced words at the slider speed and then computed WPM from wall-clock time. | The "measured" WPM was simply the slider value. Users never learned their real speed. | Separate **Measure** (self-paced, the only honest speed test) from **Train** (pacer / flash). |
| Quiz results were never stored against a session; accuracy was hard-coded to 100. | Speed was reported without comprehension — the exact failure the idea warned about. | Completion is atomic: reading time **and** quiz answers are submitted together and graded on the server. |
| No combined metric. | "Fast but understood nothing" looked like success. | Introduce **Effective Reading Rate (ERR) = WPM × comprehension**. ERR is the headline metric. |
| No feedback loop. | Users had to guess when to speed up or move up a level. | A deterministic **recommendation engine** suggests next pace and level after every session. |
| One seeded passage. | The product could not be used. | Ship a curated library: ≥ 3 passages per level, each with a quiz and glossary. |
| Guests could not read. | The landing page's main call-to-action led to a wall. | Guests can read and take quizzes; only *saving* requires an account. |
| Vocabulary was a global list unrelated to reading; "spaced repetition" was advertised but absent. | No vocabulary growth loop. | Words are looked up **inside the passage**, saved with one tap, and reviewed with a Leitner schedule. |
| Progress table updated fire-and-forget, could drift from session data. | Unreliable stats. | Progress is **derived** from sessions (single source of truth). |

---

## 2. Product vision

> ReadUp is a training gym for English reading. Every session measures how fast you read
> **and** how much you understood, then tells you exactly what to do next.

### 2.1 Target users

| Persona | Need | What ReadUp gives them |
|---|---|---|
| **Starter** (CEFR A1) | Confidence, short easy texts, no pressure | Short passages, large text, Measure mode with no timer pressure shown until the end |
| **Improver** (A2–B1) | Smoother reading, vocabulary | Glossary look-ups, saved words, gentle pace increases |
| **Fluent reader** (B2–C2) | Speed and efficiency | Pacer and Flash training, ERR tracking, harder texts |
| **Exam / work reader** | Measurable progress | History, trends, streaks, per-level stats |
| **Content admin** | Keep the library fresh | CMS with automatic difficulty analysis |

### 2.2 Core loop

```
 ┌──────────────┐   ┌───────────────┐   ┌──────────┐   ┌──────────────────┐
 │ Recommended  │──▶│ Read           │──▶│ Quiz     │──▶│ Result           │
 │ passage      │   │ Measure/Pacer/ │   │ 3–5 Qs   │   │ WPM · Comp · ERR │
 └──────────────┘   │ Flash          │   └──────────┘   │ + next step      │
        ▲           └───────────────┘                   └────────┬─────────┘
        └──────────────── progress, streak, vocabulary ◀─────────┘
```

### 2.3 Success metrics (product)

- ≥ 60 % of new sign-ups complete a first session within 24 h.
- Median ERR of users with ≥ 10 sessions increases ≥ 15 % between session 1–3 and session 8–10.
- 7-day retention ≥ 25 %.

---

## 3. Glossary

| Term | Definition |
|---|---|
| **WPM** | Words per minute = `wordCount ÷ (activeReadingMs ÷ 60 000)`, rounded. Pauses are excluded. |
| **Comprehension** | `correctAnswers ÷ totalQuestions × 100`, 0–100. |
| **ERR** | Effective Reading Rate = `round(WPM × comprehension ÷ 100)`. |
| **Measure mode** | Self-paced reading. The clock runs until the reader presses *Finished*. Produces a true WPM. |
| **Pacer mode** | A highlight advances through the text in chunks (1–3 words) at the target WPM. Trains eye movement. |
| **Flash mode** | Rapid serial visual presentation: one chunk at a time, centred, at the target WPM. Trains recognition speed. |
| **Target WPM** | The user's current training pace, adjusted by recommendations. |
| **Level** | One of four tiers: Starter (A1), Basic (A2), Intermediate (B1–B2), Advanced (C1–C2). |
| **Benchmark WPM** | Per-level speed a reader should reach before moving up (100 / 140 / 180 / 220). |
| **Leitner box** | Spaced-repetition box 1–5 for a saved word; higher boxes are reviewed less often. |

---

## 4. Functional requirements

Priority: **P0** = required for this release, **P1** = this release if feasible, **P2** = backlog.
Every P0/P1 requirement has acceptance criteria (AC) that are covered by automated tests or the manual test script in §8.

### 4.1 Accounts & authentication

| ID | P | Requirement |
|---|---|---|
| FR-AUTH-1 | P0 | Users register with name, email and password (≥ 8 chars, at least one letter and one digit). Email is case-insensitive and unique. |
| FR-AUTH-2 | P0 | Users log in with email and password. Invalid credentials return **401** with a generic message (no user enumeration). |
| FR-AUTH-3 | P0 | Sessions use a short-lived access token (15 min, in memory) and a rotating refresh token (30 days, `httpOnly` cookie, stored hashed server-side). |
| FR-AUTH-4 | P0 | Logout revokes the refresh token and clears the cookie. |
| FR-AUTH-5 | P1 | Forgot / reset password: the request always returns 202; a single-use token valid for 1 h is e-mailed (logged to the server console in development). Resetting revokes all refresh tokens. |
| FR-AUTH-6 | P0 | Guests can browse, read and take quizzes without an account. Nothing is persisted for guests. |
| FR-AUTH-7 | P0 | Roles: `USER`, `ADMIN`. Admin endpoints return 403 for non-admins. |
| FR-AUTH-8 | P2 | Email verification, social login. |

**AC:** registering twice with the same email (any case) → 409. Wrong password → 401. Expired access token is refreshed transparently by the web client. After logout, the old refresh token is rejected. Reusing a reset token → 400.

### 4.2 Onboarding & profile

| ID | P | Requirement |
|---|---|---|
| FR-PROF-1 | P0 | After registration the user picks a starting level, a goal (Speed / Comprehension / Balanced) and a daily goal in minutes (5–120). |
| FR-PROF-2 | P0 | Users can edit name, level, goal, daily goal, target WPM (60–1000) and reading font size. |
| FR-PROF-3 | P1 | Users can change their password (requires current password). |
| FR-PROF-4 | P1 | Streaks and "today" are computed in the user's IANA timezone (auto-detected by the browser). |

### 4.3 Library

| ID | P | Requirement |
|---|---|---|
| FR-LIB-1 | P0 | Public list of **published** passages, filterable by level and topic, searchable by title, paginated (default 12, max 50). |
| FR-LIB-2 | P0 | Each card shows title, summary, level, CEFR, word count and estimated reading time. |
| FR-LIB-3 | P0 | Passage detail returns content, level, question count and the **glossary**: dictionary words that occur in the text (matching inflections such as *-s, -es, -ed, -ing*). |
| FR-LIB-4 | P0 | Signed-in users get a **recommended passage**: published, at their current level, not yet completed (else least recently read). |

### 4.4 Reading practice

| ID | P | Requirement |
|---|---|---|
| FR-READ-1 | P0 | Three modes: **Measure**, **Pacer**, **Flash** (see glossary). Default is Measure. |
| FR-READ-2 | P0 | Pause / resume in all modes. Only active (unpaused) time counts. |
| FR-READ-3 | P0 | Pacer and Flash: target WPM slider (60–1000, step 10) and chunk size 1–3 words, adjustable while reading. |
| FR-READ-4 | P0 | Keyboard: `Space` play/pause, `↑/↓` ±10 WPM, `Esc` exit. All controls are reachable by keyboard and labelled for screen readers. |
| FR-READ-5 | P0 | Font size control (S / M / L / XL), persisted per user (local preference). |
| FR-READ-6 | P0 | In Measure mode glossary words are underlined; tapping one shows meaning, part of speech and example, with a *Save* action. |
| FR-READ-7 | P0 | Live display of elapsed time and progress; WPM is revealed only at the end in Measure mode (to avoid anxiety). |
| FR-READ-8 | P0 | `prefers-reduced-motion` disables smooth scrolling and decorative animation. |

### 4.5 Quiz & results

| ID | P | Requirement |
|---|---|---|
| FR-QUIZ-1 | P0 | Every published passage has 3–5 questions: multiple-choice (3–4 options) or true/false. Correct answers are never sent to the client before submission. |
| FR-QUIZ-2 | P0 | All questions must be answered before submitting. |
| FR-QUIZ-3 | P0 | Signed-in: `complete session` submits active reading time + answers in one request; the server grades, computes WPM / comprehension / ERR, stores them and returns the result. |
| FR-QUIZ-4 | P0 | The server rejects implausible sessions: active time < 1 s, active time greater than wall-clock time since start (+5 s tolerance), or WPM > 1 500 → 422. |
| FR-QUIZ-5 | P0 | Guests: answers are graded by a public endpoint; WPM is computed client-side with the shared engine. |
| FR-QUIZ-6 | P0 | The result screen shows WPM, comprehension, ERR, per-question review with the correct answer and explanation, and the recommendation. |

### 4.6 Recommendations (adaptive difficulty)

Pure, deterministic function `recommendNextStep` in `@readup/reading-engine`:

| Condition (evaluated in order) | Recommendation |
|---|---|
| Latest comprehension < 60 % | `SLOW_DOWN`: target WPM −10 % (min 60). Stay at level. |
| Last 3 sessions at this level: avg comprehension ≥ 80 % **and** avg WPM ≥ level benchmark, and a higher level exists | `LEVEL_UP`: next level, target WPM unchanged. |
| Latest comprehension ≥ 80 % | `SPEED_UP`: target WPM +10 % (max 1 000), rounded to 10. |
| Otherwise | `KEEP_GOING`: no change. |

| ID | P | Requirement |
|---|---|---|
| FR-REC-1 | P0 | Every completed session returns a recommendation with a human-readable message. |
| FR-REC-2 | P0 | The user can apply a recommendation with one click (updates target WPM and/or level). It is never applied silently. |

### 4.7 Progress

| ID | P | Requirement |
|---|---|---|
| FR-PROG-1 | P0 | Summary: total sessions, words read, minutes read, average & best WPM, average comprehension, average ERR. |
| FR-PROG-2 | P0 | Streak: current and longest run of consecutive days (user timezone) with ≥ 1 completed session. The current streak survives until the end of the day after the last activity. |
| FR-PROG-3 | P0 | Today: minutes read vs daily goal, sessions today. |
| FR-PROG-4 | P0 | Trend: WPM, comprehension and ERR of the last 20 sessions. |
| FR-PROG-5 | P0 | Activity: minutes per day for the last 30 days. |
| FR-PROG-6 | P0 | Per-level breakdown: sessions, average WPM, average comprehension. |
| FR-PROG-7 | P0 | Paginated session history. |

All progress values are **derived from completed sessions**; there is no separately maintained counter.

### 4.8 Vocabulary

| ID | P | Requirement |
|---|---|---|
| FR-VOC-1 | P0 | Public dictionary look-up by word (case- and inflection-insensitive). |
| FR-VOC-2 | P0 | Save / unsave a word (idempotent), remembering the passage it came from. |
| FR-VOC-3 | P0 | Saved-words list with search and counts (total, due, mastered = box 5). |
| FR-VOC-4 | P0 | Review: flash-cards for words due now (max 20 per round). "I knew it" moves the word up one box; "Not yet" resets it to box 1. Next review = now + {1, 2, 4, 8, 16} days for boxes 1–5. Newly saved words are due immediately. |

### 4.9 Administration (CMS)

| ID | P | Requirement |
|---|---|---|
| FR-ADM-1 | P0 | Dashboard counts: users, passages (published / draft), completed sessions, dictionary words. |
| FR-ADM-2 | P0 | Create / edit passages with title, summary, topic, content, level, published flag and 3–5 questions. Saving replaces the question set atomically. |
| FR-ADM-3 | P0 | Live difficulty analysis while typing (word count, sentences, Flesch reading ease, FK grade, CEFR estimate, suggested level). If no level is chosen, the suggested level is used. |
| FR-ADM-4 | P0 | A passage cannot be published without ≥ 3 valid questions. A passage with reading history cannot be deleted (409) — unpublish it instead. |
| FR-ADM-5 | P1 | Dictionary management: add, edit and delete words. |
| FR-ADM-6 | P2 | Bulk import, content performance analytics, user management. |

### 4.10 Difficulty engine

| ID | P | Requirement |
|---|---|---|
| FR-ENG-1 | P0 | `analyzeText` returns word count, sentence count, syllables, average sentence length, average syllables per word, Flesch reading ease, Flesch–Kincaid grade, lexical-difficulty ratio, CEFR estimate, level tier and estimated reading minutes. |
| FR-ENG-2 | P0 | CEFR uses a **hybrid** score: Flesch–Kincaid grade (60 %) and the share of long / polysyllabic words (40 %). No single signal decides the level. |
| FR-ENG-3 | P0 | All engine functions are pure, synchronous, dependency-free and shared by API and web. Line coverage ≥ 90 %. |

---

## 5. Non-functional requirements

| ID | Area | Requirement |
|---|---|---|
| NFR-1 | Performance | API p95 < 200 ms for reads on a seeded database. Public lists are cached (60 s, in-memory or Redis). The reading screen does not re-render the whole text on each tick (word state is index-based and memoised). |
| NFR-2 | Security | bcrypt (cost 12). Refresh tokens and reset tokens stored as SHA-256 hashes. Helmet headers. CORS restricted to the configured web origin. Rate limits: 100 req/min globally, 10 req/min on auth endpoints. All input validated with whitelisting; unknown fields rejected. The API refuses to start in production without a ≥ 32-character JWT secret. |
| NFR-3 | Reliability | Session completion is a single transaction. Prisma errors map to proper HTTP codes (unique → 409, not found → 404). Errors use one JSON shape: `{ statusCode, error, message, path, timestamp }`. |
| NFR-4 | Accessibility | WCAG 2.1 AA contrast, visible focus rings, labelled controls, keyboard-only operation of the reader and quiz, reduced-motion support. |
| NFR-5 | Responsiveness | Usable at 360 px, 768 px, 1024 px, 1440 px. No horizontal scrolling. |
| NFR-6 | Maintainability | TypeScript strict in packages and web; no `any` in application code. Controllers thin, logic in services, pure logic in the engine. Shared API contract types in `@readup/types`. |
| NFR-7 | Observability | Structured Nest logger; `GET /api/health` reports API and database status. OpenAPI docs at `/api/docs`. |
| NFR-8 | Testability | Engine unit tests; API service unit tests; API end-to-end tests against a real PostgreSQL; web unit tests for core hooks/utilities. CI runs lint, type-check, test and build on every push. |
| NFR-9 | Portability | Runs locally with `docker compose up` (Postgres + optional Redis) and `pnpm dev`. Redis is optional; without `REDIS_URL` the cache is in-memory. |

---

## 6. Data model (summary)

```
User ──< PracticeSession >── Passage >── ReadingLevel
 │                              │
 ├──< SavedVocabulary >── VocabularyWord
 ├──< RefreshToken              └──< QuizQuestion
 └──< PasswordResetToken
User >── ReadingLevel (current level)
```

| Entity | Key fields |
|---|---|
| **User** | email (unique, lower-case), passwordHash, role, goal, targetWpm, dailyGoalMinutes, timezone, currentLevelId, onboardedAt |
| **ReadingLevel** | name, slug, order, cefr, description, benchmarkWpm |
| **Passage** | slug, title, summary, topic, content, levelId, published, analysis snapshot (wordCount, sentenceCount, fleschReadingEase, fleschKincaidGrade, cefr, estimatedMinutes) |
| **QuizQuestion** | passageId, order, prompt, options[], correctIndex, explanation |
| **PracticeSession** | userId, passageId, levelId (snapshot), mode, status, targetWpm, startedAt, completedAt, activeDurationMs, wordsPerMinute, comprehensionScore, effectiveWpm, correctCount, totalQuestions, answers (JSON) |
| **VocabularyWord** | word (unique, lower-case), partOfSpeech, meaning, example, cefr |
| **SavedVocabulary** | userId, vocabularyWordId (unique pair), sourcePassageId, box, nextReviewAt, reviewCount, correctCount, lastReviewedAt |
| **RefreshToken / PasswordResetToken** | userId, tokenHash (unique), expiresAt, revokedAt / usedAt |

`ProgressRecord` from v1 is removed: progress is aggregated from `PracticeSession`.

---

## 7. API contract (REST, prefix `/api`)

🔓 public · 🔐 signed-in · 🛡️ admin. Full schemas: OpenAPI at `/api/docs`.

| Method & path | Auth | Purpose |
|---|---|---|
| `POST /auth/register` · `POST /auth/login` | 🔓 | Returns `{ accessToken, user }`, sets refresh cookie |
| `POST /auth/refresh` · `POST /auth/logout` | 🔓 (cookie) | Rotate / revoke refresh token |
| `POST /auth/forgot-password` · `POST /auth/reset-password` | 🔓 | Password reset |
| `GET /users/me` · `PATCH /users/me` · `POST /users/me/password` | 🔐 | Profile, preferences, onboarding, password |
| `GET /levels` | 🔓 | Reading levels |
| `GET /passages` · `GET /passages/:id` · `GET /passages/:id/questions` | 🔓 | Library, detail + glossary, questions (no answers) |
| `POST /passages/:id/questions/check` | 🔓 | Grade answers without saving (guests) |
| `GET /passages/recommended` | 🔐 | Next passage for the user |
| `POST /practice/sessions` | 🔐 | Start a session |
| `POST /practice/sessions/:id/complete` | 🔐 | Submit time + answers → result + recommendation |
| `GET /practice/sessions` · `GET /practice/sessions/:id` | 🔐 | History, detail |
| `GET /progress/summary` · `GET /progress/trend` · `GET /progress/activity` · `GET /progress/levels` | 🔐 | Analytics |
| `GET /vocabulary/lookup?word=` | 🔓 | Dictionary |
| `GET /vocabulary/saved` · `POST /vocabulary/saved` · `DELETE /vocabulary/saved/:id` | 🔐 | Saved words |
| `GET /vocabulary/review` · `POST /vocabulary/saved/:id/review` | 🔐 | Spaced repetition |
| `GET /admin/stats` · `POST /admin/analyze` | 🛡️ | Dashboard, live analysis |
| `GET/POST /admin/passages` · `GET/PATCH/DELETE /admin/passages/:id` | 🛡️ | Passage CMS |
| `GET/POST /admin/vocabulary` · `PATCH/DELETE /admin/vocabulary/:id` | 🛡️ | Dictionary CMS |
| `GET /health` | 🔓 | Liveness + DB check |

---

## 8. Acceptance test script (manual smoke test)

1. `docker compose up -d && pnpm install && pnpm db:setup && pnpm dev`.
2. Open the web app → **Try as guest** → open any Starter passage → read in Measure mode → *Finished* → answer the quiz → see WPM, comprehension, ERR and explanations. Nothing is saved.
3. Register → onboarding (pick Basic, Balanced, 10 min) → dashboard shows a recommended Basic passage and "0 / 10 min today".
4. Read it in Measure mode, tap an underlined word → *Save*. Finish and submit the quiz → result shows a recommendation → *Apply*.
5. Dashboard: streak = 1, today's minutes > 0. Progress page: one point in the trend, one row in history, per-level stats for Basic.
6. Vocabulary → the saved word is due → review → "I knew it" → it moves to box 2 and is no longer due.
7. Practice again in Pacer mode at 200 WPM with chunk size 2 → pause/resume with Space → speed with ↑/↓.
8. Log in as the seeded admin → Admin → create a passage, watch the live analysis, add 3 questions, publish → it appears in the library.
9. Log out → protected pages redirect to login; refresh token is revoked.

---

## 9. Out of scope for this release (backlog)

Email verification and social login · audio / text-to-speech · AI-generated passages and questions ·
teacher / classroom dashboards · certificates · native mobile apps · payments.
