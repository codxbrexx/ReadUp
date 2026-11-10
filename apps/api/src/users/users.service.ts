import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { isValidTimeZone, type LevelSlug } from '@readup/reading-engine';
import type { ReadingGoal, Role, UpdateProfileRequest, UserProfile } from '@readup/types';
import { type Firestore, Timestamp } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { isAlreadyExists, toIsoRequired } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';

export interface UserDoc {
  email: string;
  name: string;
  role: Role;
  goal: ReadingGoal;
  targetWpm: number;
  dailyGoalMinutes: number;
  timezone: string;
  levelSlug: LevelSlug;
  onboardedAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export const DEFAULT_TARGET_WPM = 150;
export const DEFAULT_DAILY_GOAL_MINUTES = 10;

function toProfile(id: string, doc: UserDoc): UserProfile {
  return {
    id,
    email: doc.email,
    name: doc.name,
    role: doc.role,
    goal: doc.goal,
    targetWpm: doc.targetWpm,
    dailyGoalMinutes: doc.dailyGoalMinutes,
    timezone: doc.timezone,
    levelSlug: doc.levelSlug,
    onboarded: doc.onboardedAt !== null,
    createdAt: toIsoRequired(doc.createdAt),
  };
}

@Injectable()
export class UsersService {
  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}

  private ref(uid: string) {
    return this.db.collection(Collections.users).doc(uid);
  }

  /** Profiles are created lazily on first authenticated request, so sign-up needs no extra API call. */
  async getOrCreate(user: AuthUser): Promise<UserProfile> {
    const ref = this.ref(user.uid);
    const snapshot = await ref.get();
    if (snapshot.exists) return toProfile(user.uid, snapshot.data() as UserDoc);

    const now = Timestamp.now();
    const doc: UserDoc = {
      email: user.email.toLowerCase(),
      name: user.name?.trim() || user.email.split('@')[0] || 'Reader',
      role: 'USER',
      goal: 'BALANCED',
      targetWpm: DEFAULT_TARGET_WPM,
      dailyGoalMinutes: DEFAULT_DAILY_GOAL_MINUTES,
      timezone: 'UTC',
      levelSlug: 'starter',
      onboardedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    try {
      await ref.create(doc);
      return toProfile(user.uid, doc);
    } catch (error) {
      if (!isAlreadyExists(error)) throw error;
      const existing = await ref.get();
      return toProfile(user.uid, existing.data() as UserDoc);
    }
  }

  async update(user: AuthUser, changes: UpdateProfileRequest): Promise<UserProfile> {
    if (changes.timezone !== undefined && !isValidTimeZone(changes.timezone)) {
      throw new BadRequestException(`Unknown time zone "${changes.timezone}".`);
    }
    const current = await this.getOrCreate(user);
    const { completeOnboarding, ...fields } = changes;
    const update: Partial<UserDoc> = { ...fields, updatedAt: Timestamp.now() };
    if (completeOnboarding && !current.onboarded) update.onboardedAt = Timestamp.now();

    await this.ref(user.uid).update(update);
    const snapshot = await this.ref(user.uid).get();
    return toProfile(user.uid, snapshot.data() as UserDoc);
  }
}
