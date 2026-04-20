import { Controller, Get, Post, Body, UseGuards, Delete, Param } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(private prisma: PrismaService) {}

  @Get('dashboard')
  async getDashboardStats() {
    const totalUsers = await this.prisma.user.count();
    const totalPassages = await this.prisma.passage.count();
    const totalSessions = await this.prisma.practiceSession.count();
    return {
      totalUsers,
      totalPassages,
      totalSessions,
    };
  }

  @Post('vocabulary')
  async addVocabularyWord(@Body() body: { word: string; meaning: string; example: string; difficultyLevel: string }) {
    return this.prisma.vocabularyWord.create({
      data: body,
    });
  }

  @Delete('vocabulary/:id')
  async deleteVocabularyWord(@Param('id') id: string) {
    return this.prisma.vocabularyWord.delete({
      where: { id },
    });
  }
}
