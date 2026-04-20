import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private prisma: PrismaService) {}

  async getUserProgress(userId: string) {
    return this.prisma.progressRecord.findMany({
      where: { userId },
      include: { level: true },
      orderBy: { level: { order: 'asc' } },
    });
  }

  async updateProgress(
    userId: string,
    levelId: string,
    newWpm: number,
    newAccuracy: number
  ) {
    const existing = await this.prisma.progressRecord.findUnique({
      where: {
        userId_levelId: { userId, levelId },
      },
    });

    if (existing) {
      const totalSessions = existing.sessionsCompleted;
      const newTotal = totalSessions + 1;

      // Moving average math
      const avgSpeed = ((existing.avgSpeed * totalSessions) + newWpm) / newTotal;
      const avgAccuracy = ((existing.avgAccuracy * totalSessions) + newAccuracy) / newTotal;

      return this.prisma.progressRecord.update({
        where: { id: existing.id },
        data: {
          sessionsCompleted: newTotal,
          avgSpeed,
          avgAccuracy,
        },
      });
    } else {
      return this.prisma.progressRecord.create({
        data: {
          userId,
          levelId,
          sessionsCompleted: 1,
          avgSpeed: newWpm,
          avgAccuracy: newAccuracy,
        },
      });
    }
  }
}
