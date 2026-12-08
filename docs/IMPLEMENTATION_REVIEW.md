# Reading roadmap implementation review

Reviewed 2026-12-09 against the application source, the [48 roadmap specifications](../plan/reading-roadmap/README.md), and the available tests. This is a checkout status review. Production and real-device checks are recorded separately.

All eight phases have working software. The tables describe the implemented slices and their limits. Tutor assignments (8.5) are the one feature with no working flow in this checkout. Several other specifications have open work beyond their current pilot, including placement exposure history, versioned publishing, reader anchors, broader offline downloads, and cross-device transfer.

## What to build next

The order below continues the placement work already in Explore and keeps each change small enough to verify on its own.

| Order | Build slice | Why now and what counts as done |
|---|---|---|
| **1 · Next** | [Reading placement exposure history (1.2)](../plan/reading-roadmap/features/1.2-placement.md) | The adaptive follow-up already works, but each shelf reuses a fixed three-question set. Add a second reviewed set for one existing reading shelf and remember exposed item IDs on the device. A learner who completes a sample and reloads sees fresh items while available. Once the pool is exhausted, show that the sample is repeat practice and keep the shelf selectable. Record exposure on display so skipping or abandoning a block cannot make its questions fresh again. Verify with a reload test and an exhausted-pool test. |
| 2 | [Spelling placement exposure history (1.2)](../plan/reading-roadmap/features/1.2-placement.md) | Carry the same rule to Spelling after validating it in reading. Author alternate words for one spelling band and check that changing a spelling recommendation leaves the reading shelf intact. |
| 3 | [Quiz edit regression (1.4)](../plan/reading-roadmap/features/1.4-content-authoring.md) | The API stores a quiz snapshot at session start. Add the missing integration test for an answer-key edit between start and completion. The old session grades against its snapshot and a newly started session uses the edited key. This establishes the behavior before extending version history beyond practice. |
| 4 | [Stable reader position (3.2)](../plan/reading-roadmap/features/3.2-reader-comfort.md) | Paragraph focus is available today. Pilot a word-level location for one text and verify that resizing, wrapping and leaving focus mode preserve the active word. This gives later annotation relocation a concrete anchor to build on. |
| 5 | [Spelling transfer rotation (4.8)](../plan/reading-roadmap/features/4.8-error-patterns.md) | The repair coach currently uses one transfer word per pattern. Author alternate transfer words for final-e, exclude words already seen, and record an exhausted set as practice. |

In parallel with content preparation, verify the current keyboard, screen-reader and touch flows on one representative task per strand. Reviewed phoneme recordings and more parallel-topic editions require authored assets. Plan lesson-pack downloads after validating interrupted updates for the existing book packs. Define which records can transfer between profiles before building selective sync or tutor sharing.

## Phase 1 · Finding a starting point

| Feature | Implementation and limits |
|---|---|
| 1.1 Level atlas | Explore offers Foundations through C2 previews, worked answers and independent reading and spelling choices. |
| 1.2 Placement | Explore offers a two-block reading sampler across three shelves and a two-block spelling sampler across seven bands. The reading follow-up is optional and uses both completed block scores. Skipping items yields limited evidence. Reading applies a shelf only on confirmation. Explore and Profile allow manual selection separately from the reading results. Spelling has a band override in the results. Fixed item pools repeat across visits. Both samplers need exposure history and more authored items. |
| 1.3 Skill path | Path combines time budget, focus strand, due reviews and recent practice. Learners can request easier or harder work. |
| 1.4 Authoring | Administrators can manage passages and vocabulary. Practice returns the current reading text and stores a quiz snapshot at session start. Older sessions without a snapshot use the current quiz at grading time. Editorial version history and rollback across content types remain open. |
| 1.5 Parallel texts | Explore has seven editions of the bridge-closure story. Switching editions preserves the section or explains the nearest match. Additional topics require authored editions. |

## Phase 2 · Learning to decode

| Feature | Implementation and limits |
|---|---|
| 2.1 Print tracking | Learn now includes two lines with ordered word targets, keyboard operation and a visible next-line transition. |
| 2.2 Letter sounds | Lessons model sounds in writing and can speak example words. Reviewed recordings of individual sounds still need to be produced. |
| 2.3 Blend and segment | Learners assemble six words from ordered grapheme tiles, undo choices and request hints. Spelling Studio also supports sound-to-print practice. |
| 2.4 Decodable stories | The decoding studio distinguishes first exposure, repetition and assisted work. A missed answer or narration request counts as support for the transfer activity. |
| 2.5 Irregular words | The exception-word activity models the unexpected spelling and offers separate practice. The authored collection can be extended. |

## Phase 3 · Everyday reading

| Feature | Implementation and limits |
|---|---|
| 3.1 Graded library | The catalog supports filters, saved passages and practice history. Saved results now paginate and the catalog can resolve shelves larger than the API query-string limit. |
| 3.2 Reader comfort | Reader preferences cover font, size and spacing. The reading room supports paragraph focus. Tracking an individual visual line across layout changes remains open. |
| 3.3 Personal text | Read accepts pasted text or a local UTF-8 text file. Saving creates a private device copy with its own position and annotations. Invalid imports preserve the current draft. |
| 3.4 Read aloud | The reading room tracks narrated sentences. Private text requires a local English voice and remains readable when one is unavailable. |
| 3.5 Notes and bookmarks | Learners can annotate paragraphs, bookmark them and reopen a saved private copy. Relocating a published annotation across edited editions needs an anchor-migration policy. |
| 3.6 Language support | Learn includes contextual Spanish glosses for the initial word set. More languages, editorial review and coverage in the general reader remain open. |
| 3.7 Long-form reading | Books supports chapter navigation and resuming. The API distinguishes the current position from confirmed chapters to avoid spoilers. |

## Phase 4 · Spelling

| Feature | Implementation and limits |
|---|---|
| 4.1 Dedicated studio | The Spelling page has its own band selector, exercises and notebook. Reading and spelling choices can differ. |
| 4.2 Sound to print | Learners assemble words from sound tiles and check their choices. |
| 4.3 Dictation | Pattern dictation accepts typed responses, provides repair practice and offers a silent prompt. |
| 4.4 Patterns | Band-specific pattern packs cover Foundations through C2. Authored examples determine the range within each band. |
| 4.5 Words in context | Contextual prompts ask the learner to choose a word that fits the sentence. |
| 4.6 Proofreading | The studio includes correction activities with feedback. |
| 4.7 Review | The spelling notebook schedules words for another attempt and feeds due work into Path. |
| 4.8 Error patterns | Recurring errors can unlock targeted repair and a transfer item. Each repair lesson has a fixed transfer item. Rotation and exposure tracking remain open. |

## Phase 5 · Reading for meaning

| Feature | Implementation and limits |
|---|---|
| 5.1 Word meaning | Passage glossary, saved words and scheduled vocabulary review are connected. Multiple senses and multiword entries need broader support. |
| 5.2 Literal evidence | The literal-evidence lab checks both the response and the selected text. |
| 5.3 Sequence and retell | The sequence lab lets readers order events and records the outcome. |
| 5.4 Inference | The inference lab asks learners to connect a conclusion with clues. |
| 5.5 Summaries | The summary lab collects writing and a rubric assessment. Rubric completion alone cannot establish the quality of new prose. |
| 5.6 Compare sources | The source-comparison lab presents paired material and asks learners to distinguish claims and evidence. |
| 5.7 Nonlinear reading | The mixed-format lab includes exhibit interpretation. New charts, schedules and tables need their own prompts and accessible text. |

## Phase 6 · Fluency

| Feature | Implementation and limits |
|---|---|
| 6.1 Baseline | Measure records active time, checks timing plausibility and grades comprehension against the session's question set. |
| 6.2 Paced reading | Pacer, Flash and Scroll expose pace controls, pause and comprehension checks. |
| 6.3 Phrase rereading | Fluency records rehearsal runs separately from transfer attempts. |
| 6.4 Pace advice | Progress distinguishes paced practice from comparable self-paced readings. Only the earliest completed exposure to a passage in the supplied history qualifies. Exposure outside that history is unknown. |
| 6.5 Oral reading | Fluency offers optional microphone practice. The Firebase Hosting policy now permits same-origin microphone permission requests. Real-device recording and the deployed header still need verification. |

## Phase 7 · Games

| Feature | Implementation and limits |
|---|---|
| 7.1 Word match | Word match now offers seven bands with same-band distractors, first-attempt scoring and separate personal bests. |
| 7.2 Sentence builder | Learners arrange tiles, undo moves and retry using the keyboard. All seven bands have authored sentences. Rounds can accept alternate word orders where specified, including two arrangements of the B2 evidence sentence. |
| 7.3 Word ladder | The ladder activity supports alternate valid routes. |
| 7.4 Story detective | Players pin clues and can resume a case. |
| 7.5 Branching story | Players choose paths and rewind to explore another outcome. |

## Phase 8 · Continuity and access

| Feature | Implementation and limits |
|---|---|
| 8.1 Journal | Progress presents reading results and strand-specific practice evidence. Independent and supported evidence are available for selected activities. |
| 8.2 Habits | Learners configure goals, eligible strands and streak visibility. The API deduplicates events and uses the learner's time zone. |
| 8.3 Offline | Books offers a versioned, removable text download and a bookmarkable offline reader. Comprehension has an attempt queue. General lesson-pack downloads and a common offline library remain open. |
| 8.4 Identity and sync | Anonymous identity, user-scoped API data and some owner-aware local stores exist. Account links Google or email credentials to the existing guest UID and supports sign-in, password reset, verification email and sign-out. Selective transfer between existing profiles, merge receipts and shared-device attribution remain open. Production must enable the Google and Email/Password providers. |
| 8.5 Tutor support | Tutor invites, enrollment, version-pinned assignments, scoped submissions and rubric feedback are unimplemented. The first pilot needs a tutor membership model and tests that restrict each submission to its learner and assigned tutor. |
| 8.6 Accessibility | Selected reading and game flows have keyboard, reduced-motion and speech fallback coverage. A screen-reader and touch-device pass across all phases is still required. |

## Verification

On 2026-12-09, all 79 web unit tests and 18 Chromium tests passed across Explore, Reading Room, Books and Fluency, and the roadmap regression suite. The browser tests used local application code and controlled API responses where applicable. The API emulator and production checks were outside this verification run.

### Reproducing the checks

From the ReadUp package root, run `pnpm build`, `pnpm type-check` and `pnpm lint`. Run Jest in the reading-engine, API and web packages. Run `pnpm test:e2e` with free local emulator ports, or run the API integration suite directly against existing demo emulators. Run `pnpm test:e2e:web` for Chromium interaction tests. Most browser fixtures control API responses. The separate emulator suite exercises real persistence, authorization and grading.

The browser suite contains scenarios for adaptive reading placement, spelling band selection, private text import and resume, unavailable on-device narration, print tracking, word construction, spelling repair, and offline book reading. The API integration suite covers session grading and timing validation. It does not yet exercise changing the published answer key during an in-progress session. [Browser specs](../apps/web/e2e/) · [API integration spec](../apps/api/test/learner-flow.e2e-spec.ts)

Production microphone recording, deployed auth providers and email delivery, and a full screen-reader and touch-device pass remain verification work.

The Account regression requires the Firebase Auth emulator. With the emulator running, set `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` and run `pnpm test:e2e:web e2e/account.spec.ts e2e/google-account.spec.ts`. These tests check that the learner ID is preserved through guest linking and subsequent sign-in with either provider. Production email delivery requires a separate check in the production Firebase project.
