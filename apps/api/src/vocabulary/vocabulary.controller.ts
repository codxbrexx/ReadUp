import { Controller, Get, Post, Delete, Param, UseGuards, Request } from '@nestjs/common';
import { VocabularyService } from './vocabulary.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('vocabulary')
export class VocabularyController {
  constructor(private readonly vocabularyService: VocabularyService) {}

  @Get()
  async getAllWords() {
    // Note: Can make this public later if needed
    return this.vocabularyService.findAll();
  }

  @Get('saved')
  async getSavedWords(@Request() req: any) {
    return this.vocabularyService.findSavedByUser(req.user.userId);
  }

  @Post('save/:wordId')
  async saveWord(@Request() req: any, @Param('wordId') wordId: string) {
    return this.vocabularyService.saveWord(req.user.userId, wordId);
  }

  @Delete('unsave/:wordId')
  async unsaveWord(@Request() req: any, @Param('wordId') wordId: string) {
    return this.vocabularyService.unsaveWord(req.user.userId, wordId);
  }
}
