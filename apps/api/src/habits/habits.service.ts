import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { isValidTimeZone, toDayKey } from '@readup/reading-engine';
import type { HabitEvent, HabitGoalConfig, HabitStrand, HabitSummary } from '@readup/types';
import { type Firestore, Timestamp } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { toIsoRequired } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';
import { HABIT_STRANDS, type RecordHabitEventDto, type UpdateHabitGoalDto } from './habits.dto';

interface HabitConfigDoc {
  version: number;
  goalKind: HabitGoalConfig['goalKind'];
  targetValue: number;
  eligibleStrands: HabitStrand[];
  paused: boolean;
  hideStreak: boolean;
  timezone: string;
  effectiveAt: Timestamp;
  updatedAt: Timestamp;
}

interface HabitEventDoc {
  eventId: string;
  strand: HabitStrand;
  minutes: number;
  localDate: string;
  label: string;
  createdAt: Timestamp;
}

const DEFAULT_TIMEZONE = 'UTC';

function dayDiff(fromYmd: string, toYmd: string): number {
  const from = Date.parse(`${fromYmd}T12:00:00Z`);
  const to = Date.parse(`${toYmd}T12:00:00Z`);
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.max(0, Math.round((to - from) / 86_400_000));
}

function toConfig(doc: HabitConfigDoc): HabitGoalConfig {
  return {
    version: doc.version,
    goalKind: doc.goalKind,
    targetValue: doc.targetValue,
    eligibleStrands: doc.eligibleStrands,
    paused: doc.paused,
    hideStreak: doc.hideStreak,
    timezone: doc.timezone,
    effectiveAt: toIsoRequired(doc.effectiveAt),
    updatedAt: toIsoRequired(doc.updatedAt),
  };
}

function toEvent(doc: HabitEventDoc): HabitEvent {
  return {
    eventId: doc.eventId,
    strand: doc.strand,
    minutes: doc.minutes,
    localDate: doc.localDate,
    label: doc.label,
    createdAt: toIsoRequired(doc.createdAt),
  };
}

@Injectable()
export class HabitsService {
  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}

  private configRef(uid: string) {
    return this.db.collection(Collections.users).doc(uid).collection(Collections.habits).doc('config');
  }

  private eventsCollection(uid: string) {
    return this.db.collection(Collections.users).doc(uid).collection(Collections.habitEvents);
  }

  private async getOrCreateConfig(uid: string): Promise<HabitGoalConfig> {
    const ref = this.configRef(uid);
    const snap = await ref.get();
    if (snap.exists) {
      return toConfig(snap.data() as HabitConfigDoc);
    }
    const now = Timestamp.now();
    const initial: HabitConfigDoc = {
      version: 1,
      goalKind: 'MINUTES',
      targetValue: 10,
      eligibleStrands: [...HABIT_STRANDS],
      paused: false,
      hideStreak: false,
      timezone: DEFAULT_TIMEZONE,
      effectiveAt: now,
      updatedAt: now,
    };
    await ref.set(initial);
    return toConfig(initial);
  }

  async updateConfig(user: AuthUser, dto: UpdateHabitGoalDto): Promise<HabitGoalConfig> {
    if (!isValidTimeZone(dto.timezone)) {
      throw new BadRequestException('Invalid timezone');
    }
    const uniqueStrands = Array.from(new Set(dto.eligibleStrands));
    const ref = this.configRef(user.uid);
    return this.db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const prev = snap.exists ? (snap.data() as HabitConfigDoc) : null;
      const now = Timestamp.now();
      const targetChanged =
        !prev ||
        prev.goalKind !== dto.goalKind ||
        prev.targetValue !== dto.targetValue ||
        JSON.stringify([...prev.eligibleStrands].sort()) !== JSON.stringify([...uniqueStrands].sort());

      const next: HabitConfigDoc = {
        version: (prev?.version ?? 0) + 1,
        goalKind: dto.goalKind,
        targetValue: dto.targetValue,
        eligibleStrands: uniqueStrands,
        paused: dto.paused,
        hideStreak: dto.hideStreak,
        timezone: dto.timezone,
        effectiveAt: targetChanged ? now : (prev?.effectiveAt ?? now),
        updatedAt: now,
      };
      tx.set(ref, next);
      return toConfig(next);
    });
  }

  async recordEvent(user: AuthUser, dto: RecordHabitEventDto): Promise<HabitEvent> {
    const ref = this.eventsCollection(user.uid).doc(dto.eventId);
    return this.db.runTransaction(async (tx) => {
      const existing = await tx.get(ref);
      if (existing.exists) {
        return toEvent(existing.data() as HabitEventDoc);
      }
      const doc: HabitEventDoc = {
        eventId: dto.eventId,
        strand: dto.strand,
        minutes: dto.minutes,
        localDate: dto.localDate,
        label: dto.label,
        createdAt: Timestamp.now(),
      };
      tx.create(ref, doc);
      return toEvent(doc);
    });
  }

  async getSummary(user: AuthUser): Promise<HabitSummary> {
    const config = await this.getOrCreateConfig(user.uid);
    const snap = await this.eventsCollection(user.uid).orderBy('createdAt', 'desc').get();
    const events = snap.docs.map((d) => toEvent(d.data() as HabitEventDoc));

    const todayLocalDate = toDayKey(new Date(), config.timezone);
    const eligibleSet = new Set(config.eligibleStrands);
    const eligibleEvents = events.filter((e) => eligibleSet.has(e.strand));

    const todayEligible = eligibleEvents.filter((e) => e.localDate === todayLocalDate);
    const weeklyEligible = eligibleEvents.filter((e) => dayDiff(e.localDate, todayLocalDate) < 7);

    const lastDate =
      events
        .map((e) => e.localDate)
        .sort()
        .pop() ?? null;
    const daysSinceLastActive = lastDate ? dayDiff(lastDate, todayLocalDate) : null;

    return {
      config,
      todayLocalDate,
      todayEligibleMinutes: todayEligible.reduce((sum, e) => sum + e.minutes, 0),
      todayEligibleActivities: todayEligible.length,
      weeklyMinutes: weeklyEligible.reduce((sum, e) => sum + e.minutes, 0),
      weeklyActivities: weeklyEligible.length,
      daysSinceLastActive,
      recentEvents: events.slice(0, 20),
    };
  }
}
