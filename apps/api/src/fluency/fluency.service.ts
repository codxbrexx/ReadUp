import { Inject, Injectable } from '@nestjs/common';
import type { FluencyRun, FluencyRunKind, FluencySummary } from '@readup/types';
import { type Firestore, Timestamp } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { toIsoRequired } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';
import type { RecordFluencyRunDto } from './fluency.dto';

export interface FluencyRunDoc {
  runId: string;
  packId: string;
  title: string;
  band: string;
  kind: FluencyRunKind;
  passNumber: number;
  durationMs: number;
  replays: number;
  comprehensionCorrect: boolean;
  isTransfer: boolean;
  createdAt: Timestamp;
}

interface FluencyCountersDoc {
  totalRuns: number;
  repeatedRuns: number;
  transferRuns: number;
  oralRuns: number;
}

const RECENT_LIMIT = 40;

function toFluencyRun(id: string, doc: FluencyRunDoc): FluencyRun {
  return {
    id,
    runId: doc.runId,
    packId: doc.packId,
    title: doc.title,
    band: doc.band,
    kind: doc.kind,
    passNumber: doc.passNumber,
    durationMs: doc.durationMs,
    replays: doc.replays,
    comprehensionCorrect: doc.comprehensionCorrect,
    isTransfer: doc.isTransfer,
    createdAt: toIsoRequired(doc.createdAt),
  };
}

@Injectable()
export class FluencyService {
  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}

  private runs(uid: string) {
    return this.db.collection(Collections.users).doc(uid).collection(Collections.fluencyRuns);
  }

  private countersRef(uid: string) {
    return this.db
      .collection(Collections.users)
      .doc(uid)
      .collection(Collections.fluencyCounters)
      .doc('summary');
  }

  async recordRun(user: AuthUser, dto: RecordFluencyRunDto): Promise<FluencyRun> {
    const ref = this.runs(user.uid).doc(dto.runId);
    const countersRef = this.countersRef(user.uid);
    return this.db.runTransaction(async (tx) => {
      const existing = await tx.get(ref);
      if (existing.exists) return toFluencyRun(ref.id, existing.data() as FluencyRunDoc);

      const counterSnap = await tx.get(countersRef);
      const prev: FluencyCountersDoc = counterSnap.exists
        ? (counterSnap.data() as FluencyCountersDoc)
        : { totalRuns: 0, repeatedRuns: 0, transferRuns: 0, oralRuns: 0 };

      const doc: FluencyRunDoc = {
        runId: dto.runId,
        packId: dto.packId,
        title: dto.title,
        band: dto.band,
        kind: dto.kind,
        passNumber: dto.passNumber,
        durationMs: dto.durationMs,
        replays: dto.replays,
        comprehensionCorrect: dto.comprehensionCorrect,
        isTransfer: dto.isTransfer,
        createdAt: Timestamp.now(),
      };

      const nextCounters: FluencyCountersDoc = {
        totalRuns: prev.totalRuns + 1,
        oralRuns: prev.oralRuns + (dto.kind === 'ORAL_PRACTICE' ? 1 : 0),
        transferRuns: prev.transferRuns + (dto.kind !== 'ORAL_PRACTICE' && dto.isTransfer ? 1 : 0),
        repeatedRuns: prev.repeatedRuns + (dto.kind !== 'ORAL_PRACTICE' && !dto.isTransfer ? 1 : 0),
      };

      tx.create(ref, doc);
      tx.set(countersRef, nextCounters);
      return toFluencyRun(ref.id, doc);
    });
  }

  async getSummary(user: AuthUser): Promise<FluencySummary> {
    const [recentSnap, counterSnap] = await Promise.all([
      this.runs(user.uid).orderBy('createdAt', 'desc').limit(RECENT_LIMIT).get(),
      this.countersRef(user.uid).get(),
    ]);
    const recent = recentSnap.docs.map((d) => toFluencyRun(d.id, d.data() as FluencyRunDoc));

    if (counterSnap.exists) {
      const counts = counterSnap.data() as FluencyCountersDoc;
      return {
        totalRuns: counts.totalRuns,
        repeatedRuns: counts.repeatedRuns,
        transferRuns: counts.transferRuns,
        oralRuns: counts.oralRuns,
        recent,
      };
    }

    // Legacy fallback if runs exist without a counters document yet.
    let repeatedRuns = 0;
    let transferRuns = 0;
    let oralRuns = 0;
    for (const r of recent) {
      if (r.kind === 'ORAL_PRACTICE') oralRuns += 1;
      else if (r.isTransfer) transferRuns += 1;
      else repeatedRuns += 1;
    }

    return {
      totalRuns: recent.length,
      repeatedRuns,
      transferRuns,
      oralRuns,
      recent,
    };
  }
}
