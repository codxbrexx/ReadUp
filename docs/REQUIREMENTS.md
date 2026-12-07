# ReadUp: Product and Software Requirements

| | |
|---|---|
| **Version** | 2.2, 2026-12-07 |
| **Status** | Implemented on `feature/readup-v2` |
| **Supersedes** | `srs.md`, `idea.md` sections 6 and 7, the module list in `IMPLEMENTATION_PLAN.md` |
| **Audience** | Engineers, reviewers, product owner |

This document says *what* ReadUp does and *how we know it works*. Setup, architecture and
deployment are in the root [`README.md`](../README.md).

---

## 1. Why a v2

The v1 plan described a good product, but its first implementation could not deliver the core
promise, "read faster without losing understanding":

| v1 problem | Consequence | v2 decision |
|---|---|---|
| The practice screen advanced words at the slider speed, then computed WPM from wall-clock time. | The "measured" WPM was the slider value. Learners never learned their real speed. | Separate **Measure** (self-paced, the only honest speed test) from **Train** (Pacer and Flash). |
| Quiz results were never stored against a session; accuracy was hard-coded to 100. | Speed was reported without comprehension. | Completing a session submits reading time **and** answers together; the server grades both. |
| No combined metric. | "Fast but understood nothing" looked like success. | **Effective Reading Rate (ERR) = WPM x comprehension** is the headline metric. |
| No feedback loop. | Learners had to guess when to speed up or move up a level. | A deterministic **recommendation** after every session. |
| One seeded passage. | The product could not be used. | A curated library of 16 passages across four levels, with quizzes and a seeded dictionary of 121 words. |
| Visitors had to sign up before reading. | The main call to action led to a wall. | Every visitor gets an anonymous learner profile and can practise at once. |
| Vocabulary was unrelated to reading; "spaced repetition" was advertised but absent. | No vocabulary growth loop. | Words are looked up **inside the passage**, saved with one tap and reviewed on a Leitner schedule. |
| Progress counters were updated fire-and-forget and could drift. | Unreliable statistics. | Progress is **derived** from completed sessions. |

### Decisions taken during implementation

| Date | Decision | Reason |
|---|---|---|
| 2026-11-11 | Firebase (Firestore + Authentication) replaces PostgreSQL, Prisma and Redis. | Requested by the product owner: no database server to install or run. Local development uses the Firebase Emulator Suite. |
| 2026-11-11 | Email accounts are deferred. Learners get an anonymous Firebase identity instead. | Requested by the product owner: build the learning features first, accounts later. Anonymous users can later be linked to an email login without losing data. |

---

## 2. Product vision

> ReadUp is a training gym for English reading. Every session measures how fast you read **and**
> how much you understood, then tells you exactly what to do next.

### 2.1 Target users

| Persona | Need | What ReadUp gives them |
|---|---|---|
| **Starter** (CEFR A1) | Confidence, short easy texts, no pressure | Guided sound and story lessons, untimed paragraph focus, large text and optional spoken lesson text |
| **Improver** (A2 to B1) | Smoother reading, vocabulary | Glossary look-ups, saved words, gentle pace increases |
| **Fluent reader** (B2 to C2) | Speed and efficiency | Pacer and Flash training, ERR tracking, harder texts |
| **Exam or work reader** | Measurable progress | History, trends, streaks, per-level statistics |
| **Content admin** | Keep the library fresh | CMS with automatic difficulty analysis |

### 2.2 Core loop

```
 Recommended passage -> Read (Measure, Pacer, Flash or Scroll) -> Quiz (3 to 5 questions)
        ^                                                        |
        |                                                        v
   progress, streak, vocabulary  <-  Result: WPM, comprehension, ERR and the next step
```

### 2.3 Success metrics

- At least 60 % of new learners complete a first session within 24 hours.
- Median ERR of learners with 10 or more sessions rises at least 15 % between sessions 1 to 3 and 8 to 10.
- 7-day retention of at least 25 %.

---

## 3. Glossary

| Term | Definition |
|---|---|
| **WPM** | Words per minute: `wordCount / (activeReadingMs / 60 000)`, rounded. Pauses are excluded. |
| **Comprehension** | `correctAnswers / totalQuestions x 100`, a whole number from 0 to 100. |
| **ERR** | Effective Reading Rate: `round(WPM x comprehension / 100)`. |
| **Measure mode** | Self-paced reading. The clock runs until the reader presses *I have finished*. Produces a true WPM. |
| **Pacer mode** | A highlight moves through the text in chunks of 1 to 3 words at the target WPM. |
| **Flash mode** | One chunk at a time at a fixed focal point, at the target WPM. |
| **Target WPM** | The learner's training pace for Pacer and Flash, adjusted by recommendations. |
| **Level** | Starter (A1), Basic (A2), Intermediate (B1-B2) or Advanced (C1-C2). |
| **Benchmark WPM** | Speed to reach before moving up: 100, 140, 180 and 220 for the four levels. |
| **Leitner box** | Spaced-repetition box 1 to 5 for a saved word. Higher boxes are reviewed less often. |
| **Learner ID** | The Firebase user id of the learner's anonymous profile. |

---

## 4. Functional requirements

Priority: **P0** is required for this release, **P1** is this release if feasible, **P2** is backlog.
Status: **Done**, or **Deferred** with the reason.

### 4.1 Identity and accounts

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-ID-1 | P0 | Every visitor receives an anonymous Firebase identity automatically, with no form. | Done |
| FR-ID-2 | P0 | The API verifies a Firebase ID token on every non-public request and scopes all data to that uid. | Done |
| FR-ID-3 | P0 | Roles `USER` and `ADMIN` are stored on the profile. Admin endpoints return 403 for others. Learners cannot change their own role. | Done |
| FR-ID-4 | P0 | An operator can promote a learner with `pnpm make-admin <learner-id>`. The profile page shows the learner ID. | Done |
| FR-ID-5 | P2 | Email sign-up and sign-in, linking the anonymous profile so progress is kept (Firebase `linkWithCredential`). | Implemented with guest UID preserved |
| FR-ID-6 | P2 | Password reset, email verification and social login. | Password reset, email verification and Google sign-in implemented. |

**AC:** a request without a token to a protected route returns 401; a forged token returns 401;
`PATCH /users/me` with `role` returns 400; a learner calling an admin route gets 403.

### 4.2 Onboarding and profile

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-PROF-1 | P0 | First visit to a learner page leads to onboarding: optional name, starting level (chosen by a sample sentence), goal (Balanced, Speed, Understanding) and daily goal (5 to 30 minutes). | Done |
| FR-PROF-2 | P0 | Learners can edit name, level, goal, daily goal (5 to 120) and target WPM (60 to 1000). | Done |
| FR-PROF-3 | P0 | Reading preferences (default mode, text size, words per step) are remembered per device. | Done |
| FR-PROF-4 | P1 | Streaks and "today" use the learner's IANA time zone, detected from the browser. | Done |

### 4.3 Library

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-LIB-1 | P0 | Public list of published passages, filterable by level and topic, searchable, paginated. Learners start filtered to their own level. | Done |
| FR-LIB-2 | P0 | Cards show title, summary, level, CEFR, topic, word count, estimated minutes and question count. | Done |
| FR-LIB-3 | P0 | Passage detail includes the glossary: dictionary words found in the text, matching inflections such as *-s, -es, -ed, -ing*. | Done |
| FR-LIB-4 | P0 | A recommended passage: at the learner's level, never read, otherwise the least recently read. | Done |

### 4.4 Reading practice

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-READ-1 | P0 | Four measured or training modes: Measure (default), Pacer, Flash and Scroll. | Done |
| FR-READ-2 | P0 | Pause and resume in every mode. Only active time counts. Switching tabs pauses automatically. | Done |
| FR-READ-3 | P0 | While paused the text is hidden, so paused time cannot be used to read. | Done |
| FR-READ-4 | P0 | Pacer and Flash: target WPM slider (60 to 1000, step 10) and 1 to 3 words per step, adjustable while reading. | Done |
| FR-READ-5 | P0 | Keyboard: `Space` pause or resume, up and down arrows change pace by 10, `Esc` pauses or closes a definition. | Done |
| FR-READ-6 | P0 | Text size S, M, L, XL. | Done |
| FR-READ-7 | P0 | Measure mode underlines glossary words. Selecting one shows meaning, part of speech and example, with *Save to vocabulary*. | Done |
| FR-READ-8 | P0 | Measure mode shows elapsed time but reveals WPM only at the end. | Done |
| FR-READ-9 | P0 | `prefers-reduced-motion` disables smooth scrolling and transitions. | Done |

### 4.5 Quiz and results

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-QUIZ-1 | P0 | Each published passage has 3 to 5 questions: multiple choice (3 or 4 options) or true/false. Answers never reach the browser before submission. | Done |
| FR-QUIZ-2 | P0 | One question per step, number keys choose, all questions must be answered. | Done |
| FR-QUIZ-3 | P0 | Completing a session sends active time and answers in one request; the server grades, computes WPM, comprehension and ERR, and stores them in one transaction. | Done |
| FR-QUIZ-4 | P0 | Rejected with 422: active time under 1 s, active time longer than the server-measured session (plus 5 s), or a speed above 1 500 WPM. A session cannot be completed twice (409). | Done |
| FR-QUIZ-5 | P0 | The result shows WPM, comprehension, ERR, every question with the correct answer and explanation, and the recommendation. | Done |

### 4.6 Recommendations

Pure function `recommendNextStep` in `@readup/reading-engine`, evaluated in this order:

| Condition | Recommendation |
|---|---|
| Latest comprehension below 60 % | `SLOW_DOWN`: target becomes 90 % of the lower of the current target and the measured WPM (minimum 60). |
| The last 3 sessions at this level average at least 80 % comprehension and at least the level benchmark, and a higher level exists above the learner's own | `LEVEL_UP` to the next level, pace unchanged. |
| Latest comprehension at least 80 % | `SPEED_UP`: target becomes 110 % of the higher of the current target and the measured WPM (maximum 1000), rounded to 10. |
| Otherwise | `KEEP_GOING`, no change. |

Starting from what the learner just did means a fast measured read raises the training pace, and
a speed-up never lowers the target (nor a slow-down raise it).

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-REC-1 | P0 | Every completed session returns a recommendation with a readable message. | Done |
| FR-REC-2 | P0 | The learner applies a recommendation with one click. It is never applied silently. | Done |

### 4.7 Progress

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-PROG-1 | P0 | Summary: sessions, words, minutes, average and best WPM, average comprehension, average ERR. | Done |
| FR-PROG-2 | P0 | Current and longest streak of consecutive active days. The current streak survives until the end of the day after the last session. | Done |
| FR-PROG-3 | P0 | Today: minutes against the daily goal, sessions today. | Done |
| FR-PROG-4 | P0 | Charts: speed (ERR and WPM) and comprehension for the last 20 sessions, minutes per day for 30 days. Every chart has a data table, keyboard navigation and a screen-reader readout. | Done |
| FR-PROG-5 | P0 | Per-level breakdown and paginated session history. | Done |

All progress values are derived from completed sessions; there are no separately maintained counters.

### 4.8 Vocabulary

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-VOC-1 | P0 | Dictionary look-up that accepts inflected forms. | Done |
| FR-VOC-2 | P0 | Save (idempotent) and remove words, remembering the source passage. | Done |
| FR-VOC-3 | P0 | Saved list with search and counts: total, due, mastered (box 5). | Done |
| FR-VOC-4 | P0 | Review rounds of up to 20 due words. "I knew it" moves up one box, "Not yet" returns to box 1. Next review in 1, 2, 4, 8 or 16 days. New words are due at once. | Done |

### 4.9 Administration

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-ADM-1 | P0 | Counts: learners, published and draft passages, completed sessions, dictionary words. | Done |
| FR-ADM-2 | P0 | Create and edit passages (title, summary, topic, text, level, published) with 3 to 5 questions, saved atomically. | Done |
| FR-ADM-3 | P0 | Live difficulty analysis while typing, computed in the browser by the shared engine. "Auto" level uses the suggestion. | Done |
| FR-ADM-4 | P0 | Publishing needs 3 questions (422). A passage with reading history cannot be deleted (409). | Done |
| FR-ADM-5 | P1 | Dictionary management: add, edit, delete. | Done |
| FR-ADM-6 | P2 | Bulk import, content analytics, learner management. | Backlog |

### 4.10 Difficulty engine

| ID | P | Requirement | Status |
|---|---|---|---|
| FR-ENG-1 | P0 | `analyzeText` returns words, sentences, syllables, sentence length, Flesch reading ease, Flesch-Kincaid grade, share of complex words, CEFR estimate, suggested level and estimated minutes. | Done |
| FR-ENG-2 | P0 | The CEFR estimate is hybrid: 60 % Flesch-Kincaid grade, 40 % lexical load. The suggested level and the editorially assigned level are available separately. | Done |
| FR-ENG-3 | P0 | Pure, dependency-free functions shared by API and web, with at least 90 % line coverage (currently 100 %). | Done |

---

### 4.11 Independent reading, lessons and games

| ID | Requirement | Acceptance |
|---|---|---|
| FR-ROOM-1 | Accept a personal English text of up to 50,000 characters, an included sample or a published library passage. | Personal drafts require at least one counted word and stay in page memory. Library detail errors have a retry. |
| FR-ROOM-2 | Offer a full text view, paragraph-by-paragraph focus and reader text size. | Preserve the current paragraph when toggling focus, bound both navigation buttons and reuse reading preferences. |
| FR-LESSON-1 | Teach six words through letter groups, blending cues, model sentences and tiny stories. | A learner can open any lesson, use optional speech and answer a story question with the passage visible. |
| FR-LESSON-2 | Support retries and show evidence after a correct response. | A correct answer marks that lesson complete on this device. Revisiting it allows fresh practice. |
| FR-GAME-1 | Offer three-round Word match and Sentence builder games using lesson vocabulary. | Each run uses distinct words. Distractors are distinct and a sentence always starts scrambled. |
| FR-GAME-2 | Score first-check success, offer clues and remember the best completed result for each game. | A missed round can be solved. A lower replay preserves the higher score. An incomplete run adds no result. |
| FR-ROOM-3 | Make all three activities reachable from the landing page and the responsive navigation. | A visitor can read a sample, finish a lesson or play without onboarding. These interactions create no graded sessions. |

The [phase documents](../plan/README.md) contain implementation mappings, pseudocode and test scenarios. Completion marks and game scores use device storage. Speech uses the browser's speech synthesis capability for authored lesson text. The existing learner analytics continue to derive from completed server sessions.

---

## 5. Non-functional requirements

| ID | Area | Requirement |
|---|---|---|
| NFR-1 | Performance | The library and dictionary are cached in memory (60 s and 5 min) and cleared on admin edits. The reader re-renders only the words whose state changed. |
| NFR-2 | Security | Firestore rules deny all browser access; all data flows through the API, which verifies ID tokens. Helmet headers, CORS limited to the configured origins, 120 requests per minute per client, strict input whitelisting. Emulator settings are refused in production. |
| NFR-3 | Reliability | Session completion and vocabulary reviews are Firestore transactions. Errors share one JSON shape: `{ statusCode, error, message, path, timestamp }`. Firebase connections close on shutdown. |
| NFR-4 | Accessibility | WCAG 2.1 AA contrast (text colours are 5:1 or better), visible focus, labelled controls, keyboard-only operation of reader, quiz, review and charts, reduced-motion support. |
| NFR-5 | Responsiveness | Usable from 360 px wide. Verified at 390 px and 1440 px. |
| NFR-6 | Maintainability | Strict TypeScript, no `any` in application code, thin controllers, Firestore access in repositories, pure logic in the engine, API contract types in `@readup/types`. |
| NFR-7 | Observability | `GET /api/health` reports API and Firestore status. OpenAPI docs at `/api/docs`. |
| NFR-8 | Testability | Engine, API and web unit tests for pure logic; API end-to-end tests against the Firebase emulators. |
| NFR-9 | Portability | Runs locally with no Firebase account (Emulator Suite, `demo-readup` project). Production needs one Firebase project. |

---

## 6. Data model (Firestore)

| Collection | Document id | Key fields |
|---|---|---|
| `users` | Firebase uid | name, role, goal, targetWpm, dailyGoalMinutes, timezone, levelSlug, onboardedAt |
| `users/{uid}/savedWords` | the word | meaning snapshot, sourcePassageId, box, nextReviewAt, reviewCount, correctCount |
| `passages` | slug | title, summary, topic, content, levelSlug, published, analysis snapshot, questionCount |
| `quizzes` | passage slug | questions with correct answers and explanations (never sent to browsers) |
| `sessions` | auto id | userId, passageId, levelSlug, mode, status, startedAt, completedAt, activeDurationMs, wpm, comprehension, effectiveWpm, answers |
| `dictionary` | the word | partOfSpeech, meaning, example, cefr |

Reading levels are constants in the engine, not documents.

---

## 7. API contract (REST, prefix `/api`)

Public routes need no token; every other route needs `Authorization: Bearer <Firebase ID token>`.
Full schemas are at `/api/docs`.

| Method and path | Access | Purpose |
|---|---|---|
| `GET /health` | public | API and Firestore status |
| `GET /levels` | public | Reading levels |
| `GET /passages`, `GET /passages/topics` | public | Library and topics |
| `GET /passages/:id`, `GET /passages/:id/questions` | public | Passage with glossary; questions without answers |
| `GET /vocabulary/lookup?word=` | public | Dictionary |
| `GET /users/me`, `PATCH /users/me` | learner | Profile (created on first call), preferences, onboarding |
| `GET /passages/recommended` | learner | Next passage |
| `POST /practice/sessions` | learner | Start a session |
| `POST /practice/sessions/:id/complete` | learner | Time and answers in, metrics and advice out |
| `GET /practice/sessions`, `GET /practice/sessions/:id` | learner | History |
| `GET /progress` | learner | Summary, streaks, trend, activity, levels, recommendation |
| `GET /vocabulary/saved`, `POST /vocabulary/saved`, `DELETE /vocabulary/saved/:id` | learner | Saved words |
| `GET /vocabulary/review`, `POST /vocabulary/saved/:id/review` | learner | Spaced repetition |
| `GET /admin/stats`, `POST /admin/analyze` | admin | Dashboard, analysis |
| `GET /admin/passages`, `POST /admin/passages`, `GET/PUT/DELETE /admin/passages/:id` | admin | Passage CMS |
| `GET /admin/vocabulary`, `POST /admin/vocabulary`, `PUT/DELETE /admin/vocabulary/:word` | admin | Dictionary CMS |

---

## 8. Acceptance test script

Automated equivalents: `pnpm test` (unit) and `pnpm test:e2e` (API against fresh emulators).

1. `pnpm emulators`, then `pnpm seed`, then `pnpm dev`. Open http://localhost:3000.
2. *Start training*: onboarding appears without any sign-up. Choose Basic and *Start training*.
3. The dashboard shows "Your first passage" and 0 of 10 minutes today.
4. Open the passage, keep Measure, *Start reading*. Select an underlined word, *Save to vocabulary*.
   Press `Esc` twice: the text is hidden while paused. Resume, read, *I have finished*.
5. Answer with the number keys and submit: WPM, comprehension, ERR, explanations and a next step appear. *Apply* it.
6. Progress shows the session in both charts, today's highlighted bar, a 1-day streak and the history row.
7. Vocabulary shows one word due. Review it with *I knew it*: it moves to box 2 and is no longer due.
8. Read another passage in Pacer with 2 words per step; change the pace with the arrow keys.
9. Copy the learner ID on Profile, run `pnpm make-admin <id>`, reload: *Admin* appears. Create a
   passage and watch the live analysis; publishing with fewer than 3 questions is refused.

---

## 9. Backlog

Selective profile transfer · extended narration for the passage library · AI-generated
passages and questions · teacher dashboards · certificates · native apps · payments.
