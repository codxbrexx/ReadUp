import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PracticeService {
  constructor(private prisma: PrismaService) {}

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

    return this.prisma.practiceSession.update({
      where: { id: sessionId },
      data: {
        endTime,
        wordsPerMinute: wpm,
      },
    });
  }

  async getUserSessions(userId: string) {
    return this.prisma.practiceSession.findMany({
      where: { userId },
      include: { passage: true },
      orderBy: { startTime: 'desc' },
    });
  }
}
