import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { calculateFleschKincaidEase, countWords, determineLevelTier } from '@readup/reading-engine';

@Injectable()
export class PassagesService {
  constructor(private prisma: PrismaService) {}

  async findAll(levelId?: string) {
    const where = levelId ? { levelId } : {};
    return this.prisma.passage.findMany({ where });
  }

  async findOne(id: string) {
    const passage = await this.prisma.passage.findUnique({ where: { id } });
    if (!passage) throw new NotFoundException('Passage not found');
    return passage;
  }

  async create(data: { title: string; content: string }) {
    // 1. Calculate reading difficulty metrics
    const difficultyScore = calculateFleschKincaidEase(data.content);
    const wordCount = countWords(data.content);
    const tier = determineLevelTier(data.content);

    // 2. Resolve Reading Level from DB
    const level = await this.prisma.readingLevel.findUnique({ where: { name: tier } });
    if (!level) throw new Error(`Requires reading level ${tier} in DB!`);

    // 3. Store Passage
    return this.prisma.passage.create({
      data: {
        title: data.title,
        content: data.content,
        difficultyScore,
        wordCount,
        levelId: level.id,
      },
    });
  }
}
