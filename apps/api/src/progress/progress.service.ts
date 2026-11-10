import { Injectable } from '@nestjs/common';
import type { ProgressOverview } from '@readup/types';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { toDate } from '../common/utils/firestore';
import {
  type CompletedSessionDoc,
  type SessionRecord,
  SessionsRepository,
} from '../repositories/sessions.repository';
import { UsersService } from '../users/users.service';
import { buildProgressOverview, type CompletedSample } from './progress.calculator';

export function toSample({ id, doc }: SessionRecord<CompletedSessionDoc>): CompletedSample {
  return {
    id,
    passageTitle: doc.passageTitle,
    levelSlug: doc.levelSlug,
    completedAt: toDate(doc.completedAt),
    activeDurationMs: doc.activeDurationMs,
    wordCount: doc.wordCount,
    wpm: doc.wpm,
    comprehension: doc.comprehension,
    effectiveWpm: doc.effectiveWpm,
  };
}

@Injectable()
export class ProgressService {
  constructor(
    private readonly sessions: SessionsRepository,
    private readonly users: UsersService,
  ) {}

  async overview(user: AuthUser): Promise<ProgressOverview> {
    const [profile, sessions] = await Promise.all([
      this.users.getOrCreate(user),
      this.sessions.listCompleted(user.uid),
    ]);
    return buildProgressOverview(sessions.map(toSample), profile, new Date());
  }
}
