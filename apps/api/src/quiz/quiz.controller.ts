import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { QuizService } from './quiz.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('quiz')
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get('passage/:passageId')
  async getQuestions(@Param('passageId') passageId: string) {
    return this.quizService.getQuestionsByPassage(passageId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('submit')
  async submitAnswers(@Body() body: { answers: { questionId: string; answer: string }[] }) {
    return this.quizService.submitAnswers(body);
  }
}
