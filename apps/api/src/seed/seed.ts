/* eslint-disable no-console -- command-line script */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { analyzeText } from '@readup/reading-engine';
import { Timestamp } from 'firebase-admin/firestore';
import { loadConfig } from '../config/env';
import { Collections, getDb, getFirebaseAuth } from '../firebase/firebase';
import type { DictionaryDoc } from '../repositories/dictionary.repository';
import type { PassageDoc, QuizDoc } from '../repositories/passages.repository';
import { DEFAULT_DAILY_GOAL_MINUTES, DEFAULT_TARGET_WPM, type UserDoc } from '../users/users.service';
import { SEED_DICTIONARY } from './data/dictionary';
import { SEED_PASSAGES } from './data/passages';

const envFile = resolve(__dirname, '../../.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

async function main(): Promise<void> {
  const config = loadConfig();
  const { projectId, usingEmulator } = config.firebase;

  // Seeding a real project is allowed, but only as a deliberate act.
  if (!usingEmulator && process.env.SEED_CONFIRM !== projectId) {
    throw new Error(
      `Refusing to seed the live project "${projectId}". Re-run with SEED_CONFIRM=${projectId} to confirm.`,
    );
  }
  console.log(`Seeding ${usingEmulator ? 'emulator' : 'LIVE'} project "${projectId}"…`);

  const db = getDb(config.firebase);
  const auth = getFirebaseAuth(config.firebase);
  const now = Timestamp.now();

  // ── Passages and quizzes ────────────────────────────────────────────────
  console.log('\n  Level         Engine  Words  Title');
  for (const seed of SEED_PASSAGES) {
    const analysis = analyzeText(seed.content);
    const ref = db.collection(Collections.passages).doc(seed.slug);
    const existing = await ref.get();
    const passage: PassageDoc = {
      title: seed.title,
      summary: seed.summary,
      topic: seed.topic,
      content: seed.content,
      levelSlug: seed.levelSlug,
      published: true,
      wordCount: analysis.wordCount,
      sentenceCount: analysis.sentenceCount,
      fleschReadingEase: analysis.fleschReadingEase,
      fleschKincaidGrade: analysis.fleschKincaidGrade,
      cefr: analysis.cefr,
      estimatedMinutes: analysis.estimatedMinutes,
      questionCount: seed.questions.length,
      createdAt: existing.exists ? (existing.data() as PassageDoc).createdAt : now,
      updatedAt: now,
    };
    const quiz: QuizDoc = {
      questions: seed.questions.map((question, index) => ({ id: `q${index + 1}`, ...question })),
    };
    const batch = db.batch();
    batch.set(ref, passage);
    batch.set(db.collection(Collections.quizzes).doc(seed.slug), quiz);
    await batch.commit();
    console.log(
      `  ${seed.levelSlug.padEnd(13)} ${analysis.cefr.padEnd(7)} ${String(analysis.wordCount).padStart(5)}  ${seed.title}`,
    );
  }

  // ── Dictionary ──────────────────────────────────────────────────────────
  const writer = db.bulkWriter();
  for (const [word, partOfSpeech, meaning, example, cefr] of SEED_DICTIONARY) {
    const doc: DictionaryDoc = { word, partOfSpeech, meaning, example, cefr, createdAt: now, updatedAt: now };
    void writer.set(db.collection(Collections.dictionary).doc(word), doc);
  }
  await writer.close();

  // ── Administrator ───────────────────────────────────────────────────────
  const email = (process.env.SEED_ADMIN_EMAIL ?? '').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? '';
  if (email && password) {
    const user = await auth.getUserByEmail(email).catch(() => null);
    const uid =
      user?.uid ?? (await auth.createUser({ email, password, displayName: 'ReadUp Admin', emailVerified: true })).uid;
    const ref = db.collection(Collections.users).doc(uid);
    const profile = await ref.get();
    if (profile.exists) {
      await ref.update({ role: 'ADMIN', updatedAt: now });
    } else {
      const doc: UserDoc = {
        email,
        name: 'ReadUp Admin',
        role: 'ADMIN',
        goal: 'BALANCED',
        targetWpm: DEFAULT_TARGET_WPM,
        dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
        timezone: 'UTC',
        levelSlug: 'intermediate',
        onboardedAt: now,
        createdAt: now,
        updatedAt: now,
      };
      await ref.set(doc);
    }
    console.log(`\n  Admin account: ${email}${user ? ' (already existed)' : ''}`);
  } else {
    console.log('\n  SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set — no admin account created.');
  }

  console.log(`\nDone: ${SEED_PASSAGES.length} passages, ${SEED_DICTIONARY.length} dictionary words.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
