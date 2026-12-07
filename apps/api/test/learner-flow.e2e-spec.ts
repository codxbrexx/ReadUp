import { globalAgent, request as httpRequest } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type {
  AdminPassage,
  ApiError,
  PassageDetail,
  ProgressOverview,
  QuizQuestion,
  SavedWord,
  SavedWordList,
  SessionResult,
  UserProfile,
} from '@readup/types';
import type { Firestore } from 'firebase-admin/firestore';
import request, { type Response } from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { Collections, FIRESTORE } from '../src/firebase/firebase';
import { setupApp } from '../src/setup-app';

/**
 * Runs the real HTTP API against the Firebase Emulator Suite: `pnpm test:e2e` from the repo
 * root starts throwaway emulators, or run `pnpm --filter @readup/api test:e2e` while
 * `pnpm emulators` is up. All fixture data is created here and removed afterwards.
 */
const AUTH_EMULATOR = process.env.FIREBASE_AUTH_EMULATOR_HOST ?? '127.0.0.1:9099';
const RUN = Date.now().toString(36);
const WORD = `zestful${RUN.replace(/\d/g, '')}`;

const CONTENT = [
  `The morning market was ${WORD} and loud. Farmers sold bread, cheese and fresh fruit from long wooden tables.`,
  'Children ran between the stalls while their parents chose vegetables for the week. Music played near the gate.',
  'By noon most tables were empty, and the square slowly became quiet again until the next Saturday morning.',
].join('\n\n');

interface Learner {
  uid: string;
  token: string;
}

const bodyOf = <T>(response: Response): T => response.body as T;

/** Signs up an anonymous user on the Auth emulator. `agent: false` avoids a lingering keep-alive socket. */
function anonymousLearner(): Promise<Learner> {
  const [hostname, port] = AUTH_EMULATOR.split(':');
  return new Promise((resolve, reject) => {
    const req = httpRequest(
      {
        hostname,
        port: Number(port),
        method: 'POST',
        path: '/identitytoolkit.googleapis.com/v1/accounts:signUp?key=e2e-key',
        headers: { 'Content-Type': 'application/json' },
        agent: false,
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk: Buffer) => (raw += chunk.toString()));
        res.on('end', () => {
          const body = JSON.parse(raw) as { idToken?: string; localId?: string };
          if (body.idToken && body.localId) resolve({ uid: body.localId, token: body.idToken });
          else reject(new Error(`Unexpected Auth emulator response: ${raw}`));
        });
      },
    );
    req.on('error', () => reject(new Error(`Auth emulator is not reachable at ${AUTH_EMULATOR}`)));
    req.end(JSON.stringify({ returnSecureToken: true }));
  });
}

describe('ReadUp API (e2e, Firebase emulators)', () => {
  let app: INestApplication<App>;
  let db: Firestore;
  let admin: Learner;
  let reader: Learner;
  let passage: AdminPassage;
  const sessionIds: string[] = [];

  const http = () => request(app.getHttpServer());
  const as = (learner: Learner) => ({ Authorization: `Bearer ${learner.token}` });
  const correctAnswers = () =>
    passage.questions.map((q) => ({ questionId: q.id, selectedIndex: q.correctIndex }));
  const complete = (sessionId: string, activeDurationMs: number) =>
    http()
      .post(`/api/practice/sessions/${sessionId}/complete`)
      .set(as(reader))
      .send({ activeDurationMs, answers: correctAnswers() });

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
    db = app.get<Firestore>(FIRESTORE);

    [admin, reader] = await Promise.all([anonymousLearner(), anonymousLearner()]);
    await http().get('/api/users/me').set(as(admin)).expect(200);
    await db.collection(Collections.users).doc(admin.uid).update({ role: 'ADMIN' });
  });

  afterAll(async () => {
    const batch = db.batch();
    if (passage) {
      batch.delete(db.collection(Collections.passages).doc(passage.id));
      batch.delete(db.collection(Collections.quizzes).doc(passage.id));
    }
    sessionIds.forEach((id) => batch.delete(db.collection(Collections.sessions).doc(id)));
    batch.delete(db.collection(Collections.dictionary).doc(WORD));
    for (const learner of [admin, reader]) {
      if (!learner) continue;
      const user = db.collection(Collections.users).doc(learner.uid);
      batch.delete(user.collection(Collections.savedWords).doc(WORD));
      batch.delete(user);
    }
    await batch.commit();
    await app.close();
    // Node keeps supertest's client sockets alive on the global agent; drop them so Jest exits.
    globalAgent.destroy();
  });

  it('reports health without authentication', async () => {
    const response = await http().get('/api/health').expect(200);
    expect(response.body).toMatchObject({ status: 'ok', firestore: 'up' });
  });

  it('rejects protected routes without a valid token', async () => {
    await http().get('/api/progress').expect(401);
    const response = await http().get('/api/users/me').set('Authorization', 'Bearer not-a-token').expect(401);
    expect(bodyOf<ApiError>(response)).toMatchObject({
      statusCode: 401,
      error: 'UNAUTHORIZED',
      path: '/api/users/me',
    });
  });

  it('lets an administrator publish a passage with an automatic level', async () => {
    await http()
      .post('/api/admin/vocabulary')
      .set(as(admin))
      .send({
        word: WORD,
        partOfSpeech: 'adjective',
        meaning: 'Full of energy and enthusiasm.',
        example: 'A zestful crowd.',
        cefr: 'B2',
      })
      .expect(201);

    const draft = {
      title: `E2E Market ${RUN}`,
      summary: 'A short passage used by the end-to-end tests.',
      topic: 'Community',
      content: CONTENT,
      published: true,
      questions: [
        {
          prompt: 'What did farmers sell?',
          options: ['Bread and cheese', 'Cars', 'Books'],
          correctIndex: 0,
          explanation: 'Bread, cheese and fruit.',
        },
        {
          prompt: 'The square stayed busy all day.',
          options: ['True', 'False'],
          correctIndex: 1,
          explanation: 'It became quiet by noon.',
        },
        {
          prompt: 'Where did music play?',
          options: ['Near the gate', 'In a church', 'At school'],
          correctIndex: 0,
          explanation: 'Near the gate.',
        },
      ],
    };

    const tooFew = { ...draft, questions: draft.questions.slice(0, 1) };
    await http().post('/api/admin/passages').set(as(admin)).send(tooFew).expect(422);

    passage = bodyOf<AdminPassage>(
      await http().post('/api/admin/passages').set(as(admin)).send(draft).expect(201),
    );
    expect(passage.levelSlug).toBe(passage.analysis.suggestedLevel);
    expect(passage.questions.every((q) => q.id.length > 0)).toBe(true);
  });

  it('keeps administration closed to learners', async () => {
    await http().get('/api/admin/stats').set(as(reader)).expect(403);
  });

  it('creates and onboards a learner profile lazily', async () => {
    const first = bodyOf<UserProfile>(await http().get('/api/users/me').set(as(reader)).expect(200));
    expect(first).toMatchObject({ id: reader.uid, role: 'USER', onboarded: false, levelSlug: 'starter' });

    const updated = bodyOf<UserProfile>(
      await http()
        .patch('/api/users/me')
        .set(as(reader))
        .send({
          name: 'E2E Reader',
          levelSlug: passage.levelSlug,
          timezone: 'Europe/London',
          completeOnboarding: true,
        })
        .expect(200),
    );
    expect(updated).toMatchObject({ name: 'E2E Reader', onboarded: true, timezone: 'Europe/London' });

    await http().patch('/api/users/me').set(as(reader)).send({ timezone: 'Not/AZone' }).expect(400);
    await http().patch('/api/users/me').set(as(reader)).send({ role: 'ADMIN' }).expect(400);
  });

  it('serves the passage with a glossary and without answers', async () => {
    const detail = bodyOf<PassageDetail>(await http().get(`/api/passages/${passage.id}`).expect(200));
    expect(detail.glossary[WORD]).toMatchObject({ word: WORD, partOfSpeech: 'adjective' });

    const questions = bodyOf<QuizQuestion[]>(
      await http().get(`/api/passages/${passage.id}/questions`).expect(200),
    );
    expect(questions).toHaveLength(3);
    expect(JSON.stringify(questions)).not.toContain('correctIndex');

    await http().get('/api/passages/no-such-passage').expect(404);
  });

  it('measures a session, rejects forged timings and gives advice', async () => {
    const started = await http()
      .post('/api/practice/sessions')
      .set(as(reader))
      .send({ passageId: passage.id, mode: 'MEASURE' })
      .expect(201);
    const sessionId = bodyOf<{ id: string }>(started).id;
    sessionIds.push(sessionId);

    const tooFast = bodyOf<ApiError>(await complete(sessionId, 1_500).expect(422));
    expect(tooFast.message).toContain('not plausible');
    await complete(sessionId, 600_000).expect(422);

    expect(started.body).toMatchObject({ readingText: CONTENT });
    expect(JSON.stringify(started.body)).not.toContain('correctIndex');
    const quiz = db.collection(Collections.quizzes).doc(passage.id);
    const original = (await quiz.get()).data()!;
    await quiz.update({
      questions: passage.questions.map((q) => ({
        ...q,
        correctIndex: (q.correctIndex + 1) % q.options.length,
      })),
    });
    let result: SessionResult;
    try {
      result = bodyOf<SessionResult>(await complete(sessionId, 5_000).expect(200));
    } finally {
      await quiz.set(original);
    }
    expect(result.session).toMatchObject({ status: 'COMPLETED', comprehension: 100 });
    expect(result.session.wpm).toBe(Math.round(passage.wordCount / (5_000 / 60_000)));
    expect(result.session.effectiveWpm).toBe(result.session.wpm);
    expect(result.recommendation.type).toBe('SPEED_UP');

    await complete(sessionId, 5_000).expect(409);
    await http().get(`/api/practice/sessions/${sessionId}`).set(as(admin)).expect(404);
  });

  it('derives progress from completed sessions', async () => {
    const overview = bodyOf<ProgressOverview>(await http().get('/api/progress').set(as(reader)).expect(200));
    expect(overview.summary).toMatchObject({ totalSessions: 1, averageComprehension: 100, currentStreak: 1 });
    expect(overview.trend).toHaveLength(1);

    const history = await http().get('/api/practice/sessions').set(as(reader)).expect(200);
    expect(history.body).toMatchObject({ total: 1, page: 1 });
  });

  it('saves words idempotently and schedules reviews', async () => {
    const saved = bodyOf<SavedWord>(
      await http()
        .post('/api/vocabulary/saved')
        .set(as(reader))
        .send({ word: WORD.toUpperCase(), sourcePassageId: passage.id })
        .expect(201),
    );
    expect(saved).toMatchObject({ id: WORD, box: 1 });
    await http().post('/api/vocabulary/saved').set(as(reader)).send({ word: WORD }).expect(201);

    const due = bodyOf<SavedWord[]>(await http().get('/api/vocabulary/review').set(as(reader)).expect(200));
    expect(due.map((w) => w.id)).toContain(WORD);

    const reviewed = bodyOf<SavedWord>(
      await http()
        .post(`/api/vocabulary/saved/${WORD}/review`)
        .set(as(reader))
        .send({ correct: true })
        .expect(200),
    );
    expect(reviewed).toMatchObject({ box: 2, reviewCount: 1, correctCount: 1 });

    const list = bodyOf<SavedWordList>(await http().get('/api/vocabulary/saved').set(as(reader)).expect(200));
    expect(list.stats).toMatchObject({ total: 1, due: 0, mastered: 0 });
  });

  it('records Phase 5 comprehension attempts idempotently and summarizes them', async () => {
    const payload = {
      attemptId: 'e2e-seq-1',
      activityType: 'SEQUENCE',
      itemId: 'seq-tea-toast',
      itemVersion: 'v1',
      band: 'A2',
      title: 'Morning Tea & Toast',
      supportMode: 'INDEPENDENT',
      passed: true,
      scoreLabel: 'Sequence verified',
      details: { order: ['boil', 'toast', 'serve'] },
    };

    const created = await http()
      .post('/api/comprehension/attempts')
      .set(as(reader))
      .send(payload)
      .expect(201);
    expect(created.body).toMatchObject({ attemptId: 'e2e-seq-1', passed: true });

    // Replaying the same attemptId returns the existing record without duplicating
    const replayed = await http()
      .post('/api/comprehension/attempts')
      .set(as(reader))
      .send(payload)
      .expect(201);
    expect(replayed.body).toMatchObject({ attemptId: 'e2e-seq-1' });

    const summary = await http().get('/api/comprehension/attempts').set(as(reader)).expect(200);
    expect(summary.body).toMatchObject({
      totalAttempts: 1,
      independentPasses: 1,
      supportedPasses: 0,
      byType: { SEQUENCE: 1, SUMMARY: 0, COMPARE: 0, EXHIBIT: 0 },
    });
  });

  it('tracks chapter book progress without leaking spoilers on peek-ahead', async () => {
    const ch1 = await http()
      .put('/api/books/progress/book-river-town')
      .set(as(reader))
      .send({ version: 'v1', activeChapterIndex: 0, activeParagraphIndex: 1, confirmChapter: true })
      .expect(200);
    expect(ch1.body).toMatchObject({ furthestConfirmedChapterIndex: 0 });

    const peek = await http()
      .put('/api/books/progress/book-river-town')
      .set(as(reader))
      .send({ version: 'v1', activeChapterIndex: 2, activeParagraphIndex: 0, confirmChapter: false })
      .expect(200);
    expect(peek.body).toMatchObject({ activeChapterIndex: 2, furthestConfirmedChapterIndex: 0 });
  });

  it('records phrase rereading, transfer, and oral fluency runs separately', async () => {
    await http()
      .post('/api/fluency/runs')
      .set(as(reader))
      .send({
        runId: 'e2e-fluency-1',
        packId: 'phrase-detour',
        title: 'Detour Clauses',
        band: 'B1',
        kind: 'PHRASE_REREAD',
        passNumber: 1,
        durationMs: 8500,
        replays: 1,
        comprehensionCorrect: true,
        isTransfer: false,
      })
      .expect(201);

    const summary = await http().get('/api/fluency/runs').set(as(reader)).expect(200);
    expect(summary.body).toMatchObject({ totalRuns: 1, repeatedRuns: 1, transferRuns: 0, oralRuns: 0 });
  });

  it('configures habit goals and deduplicates habit events filtered by eligible strands', async () => {
    const today = new Date().toISOString().slice(0, 10);
    await http()
      .put('/api/habits')
      .set(as(reader))
      .send({
        goalKind: 'ACTIVITIES',
        targetValue: 1,
        eligibleStrands: ['BOOKS'],
        paused: false,
        hideStreak: true,
        timezone: 'UTC',
      })
      .expect(200);

    await http()
      .post('/api/habits/events')
      .set(as(reader))
      .send({ eventId: 'e2e-habit-1', strand: 'BOOKS', minutes: 8, localDate: today, label: 'Ch. 1' })
      .expect(201);
    await http()
      .post('/api/habits/events')
      .set(as(reader))
      .send({ eventId: 'e2e-habit-2', strand: 'SPELLING', minutes: 5, localDate: today, label: 'Pattern' })
      .expect(201);

    const summary = await http().get('/api/habits').set(as(reader)).expect(200);
    expect(summary.body).toMatchObject({
      todayEligibleActivities: 1,
      todayEligibleMinutes: 8,
      config: { hideStreak: true },
    });
  });

  it('protects passages that have reading history', async () => {
    const response = await http().delete(`/api/admin/passages/${passage.id}`).set(as(admin)).expect(409);
    expect(bodyOf<ApiError>(response).message).toContain('Unpublish');
  });
});
