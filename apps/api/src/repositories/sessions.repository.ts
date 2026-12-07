import { Inject, Injectable } from '@nestjs/common';
import type { LevelSlug } from '@readup/reading-engine';
import type { AdminQuestion, PracticeMode, PracticeSession, SessionStatus } from '@readup/types';
import type { Firestore, Timestamp, Transaction } from 'firebase-admin/firestore';
import { toIso, toIsoRequired } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';

export interface StoredAnswer {
  questionId: string;
  selectedIndex: number;
  correct: boolean;
}

export interface SessionDoc {
  userId: string;
  passageId: string;
  passageTitle: string;
  levelSlug: LevelSlug;
  mode: PracticeMode;
  status: SessionStatus;
  targetWpm: number | null;
  wordCount: number;
  startedAt: Timestamp;
  completedAt: Timestamp | null;
  activeDurationMs: number | null;
  wpm: number | null;
  comprehension: number | null;
  effectiveWpm: number | null;
  correctCount: number | null;
  totalQuestions: number | null;
  answers: StoredAnswer[] | null;
  quizSnapshot?: AdminQuestion[];
}

export type CompletedSessionDoc = SessionDoc & {
  status: 'COMPLETED';
  completedAt: Timestamp;
  activeDurationMs: number;
  wpm: number;
  comprehension: number;
  effectiveWpm: number;
};

export interface SessionRecord<T extends SessionDoc = SessionDoc> {
  id: string;
  doc: T;
}

/** Upper bound on sessions loaded for analytics; ~3 years of daily practice. */
export const MAX_ANALYTICS_SESSIONS = 1_000;

export function toPracticeSession({ id, doc }: SessionRecord): PracticeSession {
  return {
    id,
    passageId: doc.passageId,
    passageTitle: doc.passageTitle,
    levelSlug: doc.levelSlug,
    mode: doc.mode,
    status: doc.status,
    targetWpm: doc.targetWpm,
    wordCount: doc.wordCount,
    startedAt: toIsoRequired(doc.startedAt),
    completedAt: toIso(doc.completedAt),
    activeDurationMs: doc.activeDurationMs,
    wpm: doc.wpm,
    comprehension: doc.comprehension,
    effectiveWpm: doc.effectiveWpm,
    correctCount: doc.correctCount,
    totalQuestions: doc.totalQuestions,
  };
}

@Injectable()
export class SessionsRepository {
  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}

  private collection() {
    return this.db.collection(Collections.sessions);
  }

  ref(id: string) {
    return this.collection().doc(id);
  }

  transaction<T>(run: (tx: Transaction) => Promise<T>): Promise<T> {
    return this.db.runTransaction(run);
  }

  async create(doc: SessionDoc): Promise<SessionRecord> {
    const ref = await this.collection().add(doc);
    return { id: ref.id, doc };
  }

  async get(id: string): Promise<SessionRecord | null> {
    const snapshot = await this.collection().doc(id).get();
    return snapshot.exists ? { id, doc: snapshot.data() as SessionDoc } : null;
  }

  private completedQuery(userId: string) {
    return this.collection()
      .where('userId', '==', userId)
      .where('status', '==', 'COMPLETED')
      .orderBy('completedAt', 'desc');
  }

  /** Completed sessions, most recent first. */
  async listCompleted(
    userId: string,
    options: { limit?: number; offset?: number } = {},
  ): Promise<SessionRecord<CompletedSessionDoc>[]> {
    let query = this.completedQuery(userId).limit(options.limit ?? MAX_ANALYTICS_SESSIONS);
    if (options.offset) query = query.offset(options.offset);
    const snapshot = await query.get();
    return snapshot.docs.map((d) => ({ id: d.id, doc: d.data() as CompletedSessionDoc }));
  }

  async countCompleted(userId?: string): Promise<number> {
    let query = this.collection().where('status', '==', 'COMPLETED');
    if (userId) query = query.where('userId', '==', userId);
    return (await query.count().get()).data().count;
  }

  async existsForPassage(passageId: string): Promise<boolean> {
    const snapshot = await this.collection().where('passageId', '==', passageId).limit(1).get();
    return !snapshot.empty;
  }
}
