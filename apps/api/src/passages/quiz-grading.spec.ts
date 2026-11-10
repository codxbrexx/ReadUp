import { BadRequestException, UnprocessableEntityException } from '@nestjs/common';
import type { StoredQuestion } from '../repositories/passages.repository';
import { gradeQuiz, toPublicQuestion } from './quiz-grading';

const QUESTIONS: StoredQuestion[] = [
  {
    id: 'q1',
    prompt: 'Who is Max?',
    options: ['A cat', 'A dog', 'A bird'],
    correctIndex: 1,
    explanation: 'He is a dog.',
  },
  {
    id: 'q2',
    prompt: 'It was sunny.',
    options: ['True', 'False'],
    correctIndex: 0,
    explanation: 'The sun was warm.',
  },
  {
    id: 'q3',
    prompt: 'Where?',
    options: ['Park', 'Beach', 'School'],
    correctIndex: 0,
    explanation: 'At the park.',
  },
];

describe('gradeQuiz', () => {
  it('scores a fully correct sheet', () => {
    const grade = gradeQuiz(QUESTIONS, [
      { questionId: 'q1', selectedIndex: 1 },
      { questionId: 'q2', selectedIndex: 0 },
      { questionId: 'q3', selectedIndex: 0 },
    ]);
    expect(grade).toMatchObject({ correctCount: 3, totalQuestions: 3, comprehension: 100 });
  });

  it('rounds partial scores and returns explanations in question order', () => {
    const grade = gradeQuiz(QUESTIONS, [
      { questionId: 'q3', selectedIndex: 2 },
      { questionId: 'q1', selectedIndex: 1 },
      { questionId: 'q2', selectedIndex: 1 },
    ]);
    expect(grade.comprehension).toBe(33);
    expect(grade.answers.map((a) => [a.questionId, a.correct])).toEqual([
      ['q1', true],
      ['q2', false],
      ['q3', false],
    ]);
    expect(grade.answers[1]).toMatchObject({
      selectedIndex: 1,
      correctIndex: 0,
      explanation: 'The sun was warm.',
    });
  });

  it('requires every question to be answered', () => {
    expect(() => gradeQuiz(QUESTIONS, [{ questionId: 'q1', selectedIndex: 1 }])).toThrow(BadRequestException);
  });

  it('rejects duplicate answers for one question', () => {
    expect(() =>
      gradeQuiz(QUESTIONS, [
        { questionId: 'q1', selectedIndex: 1 },
        { questionId: 'q1', selectedIndex: 0 },
        { questionId: 'q2', selectedIndex: 0 },
      ]),
    ).toThrow('only be answered once');
  });

  it('rejects unknown questions and out-of-range options', () => {
    const valid = [
      { questionId: 'q1', selectedIndex: 1 },
      { questionId: 'q2', selectedIndex: 0 },
    ];
    expect(() => gradeQuiz(QUESTIONS, [...valid, { questionId: 'nope', selectedIndex: 0 }])).toThrow(
      'unknown question',
    );
    expect(() => gradeQuiz(QUESTIONS, [...valid, { questionId: 'q3', selectedIndex: 3 }])).toThrow(
      'does not exist',
    );
  });

  it('refuses to grade a passage without questions', () => {
    expect(() => gradeQuiz([], [])).toThrow(UnprocessableEntityException);
  });
});

describe('toPublicQuestion', () => {
  it('never exposes the answer key', () => {
    const question = toPublicQuestion(QUESTIONS[0]);
    expect(question).toEqual({ id: 'q1', prompt: 'Who is Max?', options: ['A cat', 'A dog', 'A bird'] });
    expect(question).not.toHaveProperty('correctIndex');
    expect(question).not.toHaveProperty('explanation');
  });
});
