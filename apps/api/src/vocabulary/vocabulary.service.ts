import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VocabularyService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.vocabularyWord.findMany();
  }

  async findSavedByUser(userId: string) {
    const saved = await this.prisma.savedVocabulary.findMany({
      where: { userId },
      include: { word: true },
      orderBy: { createdAt: 'desc' },
    });
    return saved.map(s => s.word);
  }

  async saveWord(userId: string, wordId: string) {
    const word = await this.prisma.vocabularyWord.findUnique({ where: { id: wordId } });
    if (!word) throw new NotFoundException('Vocabulary word not found');

    return this.prisma.savedVocabulary.upsert({
      where: {
        userId_vocabularyWordId: {
          userId,
          vocabularyWordId: wordId,
        },
      },
      update: {},
      create: {
        userId,
        vocabularyWordId: wordId,
      },
    });
  }

  async unsaveWord(userId: string, wordId: string) {
    try {
      await this.prisma.savedVocabulary.delete({
        where: {
          userId_vocabularyWordId: {
            userId,
            vocabularyWordId: wordId,
          },
        },
      });
      return { success: true };
    } catch (e) {
      // Ignored if it doesn't exist
      return { success: false };
    }
  }
}
