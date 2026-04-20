import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProgressService } from '../progress/progress.service';

@Injectable()
export class PracticeService {
  constructor(
    private prisma: PrismaService,
    private progressService: ProgressService,
  ) {}

  async startSession(userId: string, passageId: string) {
    const passage = await this.prisma.passage.findUnique({ where: { id: passageId } });
    if (!passage) throw new NotFoundException('Passage not found');

    return this.prisma.practiceSession.create({
      data: {
        userId,
        passageId,
      },
    });
  }

  async endSession(sessionId: string, userId: string, endTimeParam?: string) {
    const session = await this.prisma.practiceSession.findFirst({
      where: { id: sessionId, userId, endTime: null },
      include: { passage: true },
    });

    if (!session) throw new NotFoundException('Active session not found');

    const endTime = endTimeParam ? new Date(endTimeParam) : new Date();
    const durationMs = endTime.getTime() - session.startTime.getTime();
    const durationMinutes = durationMs / 60000;

    // Calculate WPM
    const wpm = durationMinutes > 0 ? Math.round(session.passage.wordCount / durationMinutes) : 0;

    // Default accuracy for now (can be updated when we merge quiz scores)
    const accuracy = 100;

    const updatedSession = await this.prisma.practiceSession.update({
      where: { id: sessionId },
      data: {
        endTime,
        wordsPerMinute: wpm,
      },
    });

    // Update global progress asynchronously (fire and forget)
    this.progressService.updateProgress(userId, session.passage.levelId, wpm, accuracy).catch(console.error);

    return updatedSession;
  }

  async getUserSessions(userId: string) {
    return this.prisma.practiceSession.findMany({
      where: { userId },
      include: { passage: true },
      orderBy: { startTime: 'desc' },
    });
  }
}
