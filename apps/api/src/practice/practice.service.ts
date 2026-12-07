import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { calculateEffectiveWpm, validateSessionTiming } from '@readup/reading-engine';
import type { Paginated, PracticeSession, QuizGrade, SessionResult, StartedSession } from '@readup/types';
import { Timestamp } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import type { PaginationQueryDto } from '../common/dto/pagination.dto';
import { gradeQuiz, toPublicQuestion } from '../passages/quiz-grading';
import { buildRecommendation } from '../progress/progress.calculator';
import { toSample } from '../progress/progress.service';
import { PassagesRepository } from '../repositories/passages.repository';
import {
  type CompletedSessionDoc,
  type SessionDoc,
  SessionsRepository,
  toPracticeSession,
} from '../repositories/sessions.repository';
import { UsersService } from '../users/users.service';
import type { CompleteSessionDto, StartSessionDto } from './practice.dto';

@Injectable()
export class PracticeService {
  constructor(
    private readonly sessions: SessionsRepository,
    private readonly passages: PassagesRepository,
    private readonly users: UsersService,
  ) {}

  async start(user: AuthUser, dto: StartSessionDto): Promise<StartedSession> {
    const passage = await this.passages.practiceMaterial(dto.passageId);
    if (!passage?.doc.published) throw new NotFoundException('Passage not found.');
    if (!passage.questions.length) throw new UnprocessableEntityException('This passage has no quiz yet.');
    await this.users.getOrCreate(user);

    const record = await this.sessions.create({
      userId: user.uid,
      passageId: passage.id,
      passageTitle: passage.doc.title,
      levelSlug: passage.doc.levelSlug,
      mode: dto.mode,
      status: 'IN_PROGRESS',
      targetWpm: dto.mode === 'MEASURE' ? null : (dto.targetWpm ?? null),
      wordCount: passage.doc.wordCount,
      startedAt: Timestamp.now(),
      completedAt: null,
      activeDurationMs: null,
      wpm: null,
      comprehension: null,
      effectiveWpm: null,
      correctCount: null,
      totalQuestions: null,
      answers: null,
      quizSnapshot: passage.questions,
    });
    return {
      ...toPracticeSession(record),
      readingText: passage.doc.content,
      questions: passage.questions.map(toPublicQuestion),
    };
  }

  /**
   * Grades the quiz, validates timing against the server clock and stores the result in one
   * transaction, so a session can never be completed twice or with a forged duration.
   */
  async complete(user: AuthUser, sessionId: string, dto: CompleteSessionDto): Promise<SessionResult> {
    const ref = this.sessions.ref(sessionId);

    const { completed, grade } = await this.sessions.transaction(
      async (tx): Promise<{ completed: CompletedSessionDoc; grade: QuizGrade }> => {
        const snapshot = await tx.get(ref);
        const session = snapshot.data() as SessionDoc | undefined;
        if (!session || session.userId !== user.uid) throw new NotFoundException('Session not found.');
        if (session.status === 'COMPLETED') throw new ConflictException('This session is already complete.');

        const grade = gradeQuiz(
          session.quizSnapshot ?? (await this.passages.getQuestions(session.passageId)),
          dto.answers,
        );
        const now = Timestamp.now();
        const timing = validateSessionTiming({
          wordCount: session.wordCount,
          activeMs: dto.activeDurationMs,
          wallClockMs: now.toMillis() - session.startedAt.toMillis(),
        });
        if (!timing.valid) throw new UnprocessableEntityException(timing.reason);

        const completed: CompletedSessionDoc = {
          ...session,
          status: 'COMPLETED',
          completedAt: now,
          activeDurationMs: dto.activeDurationMs,
          wpm: timing.wpm,
          comprehension: grade.comprehension,
          effectiveWpm: calculateEffectiveWpm(timing.wpm, grade.comprehension),
          correctCount: grade.correctCount,
          totalQuestions: grade.totalQuestions,
          answers: grade.answers.map(({ questionId, selectedIndex, correct }) => ({
            questionId,
            selectedIndex,
            correct,
          })),
        };
        tx.set(ref, completed);
        return { completed, grade };
      },
    );

    const [profile, history] = await Promise.all([
      this.users.getOrCreate(user),
      this.sessions.listCompleted(user.uid, { limit: 50 }),
    ]);
    const samples = history.map(toSample);
    if (!samples.some((s) => s.id === sessionId))
      samples.unshift(toSample({ id: sessionId, doc: completed }));
    const { recommendation, nextLevel } = buildRecommendation(samples, completed.levelSlug, profile);

    return {
      session: toPracticeSession({ id: sessionId, doc: completed }),
      grade,
      recommendation,
      nextLevel,
    };
  }

  async list(user: AuthUser, query: PaginationQueryDto): Promise<Paginated<PracticeSession>> {
    const [records, total] = await Promise.all([
      this.sessions.listCompleted(user.uid, {
        limit: query.pageSize,
        offset: (query.page - 1) * query.pageSize,
      }),
      this.sessions.countCompleted(user.uid),
    ]);
    return { items: records.map(toPracticeSession), total, page: query.page, pageSize: query.pageSize };
  }

  async get(user: AuthUser, id: string): Promise<PracticeSession> {
    const record = await this.sessions.get(id);
    if (!record || record.doc.userId !== user.uid) throw new NotFoundException('Session not found.');
    return toPracticeSession(record);
  }
}
