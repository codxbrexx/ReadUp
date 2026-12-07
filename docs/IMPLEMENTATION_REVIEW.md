# Reading roadmap implementation review

This inventory covers the 48 feature specifications in the eight-phase reading roadmap. Each row describes a learner action available in this checkout, or identifies the missing workflow. A working activity establishes coverage for that example. It takes further content and testing to establish coverage across all seven bands.

## Phase 1 · Finding a starting point

| Feature | Implementation and limits |
|---|---|
| 1.1 Level atlas | Explore offers Foundations through C2 previews, worked answers and independent reading and spelling choices. |
| 1.2 Placement | Explore offers three reading blocks. The new spelling sampler starts at any of seven bands, scores three typed words and can try an adjacent band. Skipped items show limited evidence. Learners can override the suggestion. The reading sampler still needs a second adaptive block and both samplers need exposure history across visits. |
| 1.3 Skill path | Path combines time budget, focus strand, due reviews and recent practice. Learners can request easier or harder work. |
| 1.4 Authoring | Administrators can manage passages and vocabulary. New timed sessions pin their text and quiz at start. Legacy sessions retain their existing grading fallback. A common editorial version history for books, games and spelling packs remains open. |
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
| 4.8 Error patterns | Recurring errors can unlock targeted repair and a transfer item. A fixed transfer item can become familiar on later visits. |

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
| 8.5 Tutor support | Invites, enrollment, version-pinned assignments, scoped submissions and tutor feedback remain open. The content administrator role does not grant tutor access. |
| 8.6 Accessibility | Selected reading and game flows have keyboard, reduced-motion and speech fallback coverage. A screen-reader and touch-device pass across all phases is still required. |

## Reproducing the checks

From the ReadUp package root, run `pnpm build`, `pnpm type-check` and `pnpm lint`. Run Jest in the reading-engine, API and web packages. Run `pnpm test:e2e` with free local emulator ports, or run the API integration suite directly against existing demo emulators. Run `pnpm test:e2e:web` for Chromium interaction tests. Most browser fixtures control API responses. The separate emulator suite exercises real persistence, authorization and grading.

The browser regressions cover private text import and resume, unavailable on-device narration, print tracking, word construction, changing spelling placement and reading a saved chapter offline. The API regression starts a timed session, edits the published answer key, submits the original answers and checks the learner still earns full credit.

The Account regression requires the Firebase Auth emulator. With the emulator running, set `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099` and run `pnpm test:e2e:web e2e/account.spec.ts e2e/google-account.spec.ts`. These tests check that the learner ID is preserved through guest linking and subsequent sign-in with either provider. Production email delivery requires a separate check in the production Firebase project.
