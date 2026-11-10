import { analyzeText } from '@readup/reading-engine';
import { Timestamp } from 'firebase-admin/firestore';
import { Collections, getDb } from '../firebase/firebase';
import type { DictionaryDoc } from '../repositories/dictionary.repository';
import type { PassageDoc, QuizDoc } from '../repositories/passages.repository';
import { SEED_DICTIONARY } from './data/dictionary';
import { SEED_PASSAGES } from './data/passages';
import { loadScriptConfig } from './script-env';

/** Idempotent: passages are keyed by slug and dictionary words by the word itself. */
async function main(): Promise<void> {
  const config = loadScriptConfig();
  const { projectId, usingEmulator } = config.firebase;

  // Seeding a real project is allowed, but only as a deliberate act.
  if (!usingEmulator && process.env.SEED_CONFIRM !== projectId) {
    throw new Error(
      `Refusing to seed the live project "${projectId}". Re-run with SEED_CONFIRM=${projectId} to confirm.`,
    );
  }
  console.log(`Seeding ${usingEmulator ? 'emulator' : 'LIVE'} project "${projectId}"`);

  const db = getDb(config.firebase);
  const now = Timestamp.now();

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

  const writer = db.bulkWriter();
  for (const [word, partOfSpeech, meaning, example, cefr] of SEED_DICTIONARY) {
    const doc: DictionaryDoc = { word, partOfSpeech, meaning, example, cefr, createdAt: now, updatedAt: now };
    void writer.set(db.collection(Collections.dictionary).doc(word), doc);
  }
  await writer.close();

  console.log(`\nDone: ${SEED_PASSAGES.length} passages, ${SEED_DICTIONARY.length} dictionary words.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
