import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QuizService {
  constructor(private prisma: PrismaService) {}

  async getQuestionsByPassage(passageId: string) {
    const passage = await this.prisma.passage.findUnique({ where: { id: passageId } });
    if (!passage) throw new NotFoundException('Passage not found');

    const questions = await this.prisma.quizQuestion.findMany({
      where: { passageId },
    });

    // Strip out correctAnswer for the client
    return questions.map(({ correctAnswer, ...q }) => q);
  }

  async submitAnswers(submission: { answers: { questionId: string; answer: string }[] }) {
    const questionIds = submission.answers.map(a => a.questionId);
    
    // Fetch real answers
    const questions = await this.prisma.quizQuestion.findMany({
      where: { id: { in: questionIds } },
    });

    let correctCount = 0;
    
    submission.answers.forEach(sub => {
      const dbQuestion = questions.find(q => q.id === sub.questionId);
      if (dbQuestion && dbQuestion.correctAnswer === sub.answer) {
        correctCount++;
      }
    });

    const scorePercentage = questions.length > 0 ? (correctCount / questions.length) * 100 : 0;

    return {
      correctCount,
      totalQuestions: questions.length,
      scorePercentage,
    };
  }
}
