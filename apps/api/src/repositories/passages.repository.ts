import { Inject, Injectable } from '@nestjs/common';
import type { CefrLevel, LevelSlug } from '@readup/reading-engine';
import type { AdminQuestion, PassageSummary } from '@readup/types';
import type { Firestore, Timestamp } from 'firebase-admin/firestore';
import { TtlCache } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';

export type StoredQuestion = AdminQuestion;

export interface PassageDoc {
  title: string;
  summary: string;
  topic: string;
  content: string;
  levelSlug: LevelSlug;
  published: boolean;
  wordCount: number;
  sentenceCount: number;
  fleschReadingEase: number;
  fleschKincaidGrade: number;
  cefr: CefrLevel;
  estimatedMinutes: number;
  questionCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface QuizDoc {
  questions: StoredQuestion[];
}

export interface PassageRecord {
  id: string;
  doc: PassageDoc;
}

export function toPassageSummary({ id, doc }: PassageRecord): PassageSummary {
  return {
    id,
    slug: id,
    title: doc.title,
    summary: doc.summary,
    topic: doc.topic,
    levelSlug: doc.levelSlug,
    cefr: doc.cefr,
    wordCount: doc.wordCount,
    estimatedMinutes: doc.estimatedMinutes,
    questionCount: doc.questionCount,
  };
}

/**
 * Passages are stored as `passages/{slug}` and their answer keys separately as
 * `quizzes/{slug}`, so a passage can be served without ever loading the answers.
 */
@Injectable()
export class PassagesRepository {
  private readonly cache = new TtlCache<PassageRecord[]>(60_000);

  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}

  private passages() {
    return this.db.collection(Collections.passages);
  }

  private quizzes() {
    return this.db.collection(Collections.quizzes);
  }

  /** Every passage including drafts. The library is small, so filtering happens in memory. */
  all(): Promise<PassageRecord[]> {
    return this.cache.get(async () => {
      const snapshot = await this.passages().get();
      return snapshot.docs.map((d) => ({ id: d.id, doc: d.data() as PassageDoc }));
    });
  }

  async published(): Promise<PassageRecord[]> {
    return (await this.all()).filter((record) => record.doc.published);
  }

  async get(id: string): Promise<PassageRecord | null> {
    const snapshot = await this.passages().doc(id).get();
    return snapshot.exists ? { id, doc: snapshot.data() as PassageDoc } : null;
  }

  async practiceMaterial(id: string) {
    return this.db.runTransaction(
      async (tx) => {
        const [passage, quiz] = await tx.getAll(this.passages().doc(id), this.quizzes().doc(id));
        if (!passage.exists) return null;
        return {
          id: passage.id,
          doc: passage.data() as PassageDoc,
          questions: (quiz.data() as QuizDoc | undefined)?.questions ?? [],
        };
      },
      { readOnly: true },
    );
  }

  async exists(id: string): Promise<boolean> {
    return (await this.passages().doc(id).get()).exists;
  }

  async getQuestions(id: string): Promise<StoredQuestion[]> {
    const snapshot = await this.quizzes().doc(id).get();
    return snapshot.exists ? (snapshot.data() as QuizDoc).questions : [];
  }

  /** Writes the passage and its question set atomically. */
  async save(id: string, doc: PassageDoc, questions: StoredQuestion[]): Promise<void> {
    const batch = this.db.batch();
    batch.set(this.passages().doc(id), doc);
    batch.set(this.quizzes().doc(id), { questions } satisfies QuizDoc);
    await batch.commit();
    this.cache.invalidate();
  }

  async delete(id: string): Promise<void> {
    const batch = this.db.batch();
    batch.delete(this.passages().doc(id));
    batch.delete(this.quizzes().doc(id));
    await batch.commit();
    this.cache.invalidate();
  }

  async count(published: boolean): Promise<number> {
    const snapshot = await this.passages().where('published', '==', published).count().get();
    return snapshot.data().count;
  }
}
