import { Inject, Injectable } from '@nestjs/common';
import type {
  ComprehensionActivityType,
  ComprehensionAttempt,
  ComprehensionSummary,
  ComprehensionSupportMode,
} from '@readup/types';
import { type Firestore, Timestamp } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { toIsoRequired } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';
import type { CreateComprehensionAttemptDto } from './comprehension.dto';

export interface ComprehensionAttemptDoc {
  attemptId: string;
  activityType: ComprehensionActivityType;
  itemId: string;
  itemVersion: string;
  band: string;
  title: string;
  supportMode: ComprehensionSupportMode;
  passed: boolean;
  scoreLabel: string;
  details: Record<string, unknown>;
  createdAt: Timestamp;
}

const MAX_RECENT = 40;

function toAttempt(id: string, doc: ComprehensionAttemptDoc): ComprehensionAttempt {
  return {
    id,
    attemptId: doc.attemptId,
    activityType: doc.activityType,
    itemId: doc.itemId,
    itemVersion: doc.itemVersion,
    band: doc.band,
    title: doc.title,
    supportMode: doc.supportMode,
    passed: doc.passed,
    scoreLabel: doc.scoreLabel,
    details: doc.details ?? {},
    createdAt: toIsoRequired(doc.createdAt),
  };
}

@Injectable()
export class ComprehensionService {
  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}

  private attempts(uid: string) {
    return this.db.collection(Collections.users).doc(uid).collection(Collections.comprehensionAttempts);
  }

  /**
   * Idempotent write keyed by attemptId so retries after connectivity loss never double-count.
   */
  async recordAttempt(user: AuthUser, dto: CreateComprehensionAttemptDto): Promise<ComprehensionAttempt> {
    const ref = this.attempts(user.uid).doc(dto.attemptId);
    return this.db.runTransaction(async (tx) => {
      const existing = await tx.get(ref);
      if (existing.exists) {
        return toAttempt(ref.id, existing.data() as ComprehensionAttemptDoc);
      }

      const doc: ComprehensionAttemptDoc = {
        attemptId: dto.attemptId,
        activityType: dto.activityType,
        itemId: dto.itemId,
        itemVersion: dto.itemVersion,
        band: dto.band,
        title: dto.title,
        supportMode: dto.supportMode,
        passed: dto.passed,
        scoreLabel: dto.scoreLabel,
        details: dto.details ?? {},
        createdAt: Timestamp.now(),
      };
      tx.create(ref, doc);
      return toAttempt(ref.id, doc);
    });
  }

  async getSummary(user: AuthUser): Promise<ComprehensionSummary> {
    const snapshot = await this.attempts(user.uid).orderBy('createdAt', 'desc').get();
    const all = snapshot.docs.map((d) => toAttempt(d.id, d.data() as ComprehensionAttemptDoc));

    const byType: Record<ComprehensionActivityType, number> = {
      LITERAL: 0,
      INFERENCE: 0,
      SEQUENCE: 0,
      SUMMARY: 0,
      COMPARE: 0,
      EXHIBIT: 0,
    };
    let independentPasses = 0;
    let supportedPasses = 0;

    for (const item of all) {
      byType[item.activityType] += 1;
      if (item.passed) {
        if (item.supportMode === 'INDEPENDENT') independentPasses += 1;
        else supportedPasses += 1;
      }
    }

    return {
      totalAttempts: all.length,
      independentPasses,
      supportedPasses,
      byType,
      recent: all.slice(0, MAX_RECENT),
    };
  }
}
