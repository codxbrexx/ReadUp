import { BadRequestException, UnprocessableEntityException } from '@nestjs/common';
import { calculateComprehension } from '@readup/reading-engine';
import type { QuizAnswer, QuizGrade, QuizQuestion } from '@readup/types';
import type { StoredQuestion } from '../repositories/passages.repository';

export function toPublicQuestion(question: StoredQuestion): QuizQuestion {
  return { id: question.id, prompt: question.prompt, options: question.options };
}

/** Grades a complete answer sheet. Every question must be answered exactly once. */
export function gradeQuiz(questions: StoredQuestion[], answers: QuizAnswer[]): QuizGrade {
  if (questions.length === 0) {
    throw new UnprocessableEntityException('This passage has no quiz yet.');
  }

  const byQuestion = new Map(answers.map((answer) => [answer.questionId, answer]));
  if (byQuestion.size !== answers.length) {
    throw new BadRequestException('Each question can only be answered once.');
  }
  const known = new Set(questions.map((q) => q.id));
  if (answers.some((answer) => !known.has(answer.questionId))) {
    throw new BadRequestException('The answer sheet contains an unknown question.');
  }

  const graded = questions.map((question) => {
    const answer = byQuestion.get(question.id);
    if (!answer) throw new BadRequestException('Answer every question before submitting.');
    if (answer.selectedIndex < 0 || answer.selectedIndex >= question.options.length) {
      throw new BadRequestException('An answer refers to an option that does not exist.');
    }
    return {
      questionId: question.id,
      prompt: question.prompt,
      options: question.options,
      selectedIndex: answer.selectedIndex,
      correctIndex: question.correctIndex,
      correct: answer.selectedIndex === question.correctIndex,
      explanation: question.explanation,
    };
  });

  const correctCount = graded.filter((answer) => answer.correct).length;
  return {
    correctCount,
    totalQuestions: questions.length,
    comprehension: calculateComprehension(correctCount, questions.length),
    answers: graded,
  };
}
