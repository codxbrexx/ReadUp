import { Test, TestingModule } from '@nestjs/testing';
import { QuizService } from './quiz.service';
import { PrismaService } from '../prisma/prisma.service';

const mockPrismaService = {
  quizQuestion: {
    findMany: jest.fn(),
  },
  passage: {
    findUnique: jest.fn(),
  },
};

describe('QuizService', () => {
  let service: QuizService;
  let prisma: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QuizService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<QuizService>(QuizService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should calculate 100% score for all correct answers', async () => {
    const mockDbQuestions = [
      { id: 'q1', correctAnswer: 'A' },
      { id: 'q2', correctAnswer: 'C' },
    ];
    prisma.quizQuestion.findMany.mockResolvedValue(mockDbQuestions);

    const submission = {
      answers: [
        { questionId: 'q1', answer: 'A' },
        { questionId: 'q2', answer: 'C' },
      ],
    };

    const result = await service.submitAnswers(submission);
    
    expect(result.correctCount).toEqual(2);
    expect(result.totalQuestions).toEqual(2);
    expect(result.scorePercentage).toEqual(100);
  });

  it('should calculate 50% score for half correct answers', async () => {
    const mockDbQuestions = [
      { id: 'q1', correctAnswer: 'A' },
      { id: 'q2', correctAnswer: 'C' },
    ];
    prisma.quizQuestion.findMany.mockResolvedValue(mockDbQuestions);

    const submission = {
      answers: [
        { questionId: 'q1', answer: 'A' }, // Correct
        { questionId: 'q2', answer: 'B' }, // Wrong
      ],
    };

    const result = await service.submitAnswers(submission);
    
    expect(result.correctCount).toEqual(1);
    expect(result.scorePercentage).toEqual(50);
  });

  it('should return 0% if no properties match', async () => {
    const mockDbQuestions = [
      { id: 'q1', correctAnswer: 'A' },
    ];
    prisma.quizQuestion.findMany.mockResolvedValue(mockDbQuestions);

    const submission = {
      answers: [
        { questionId: 'q1', answer: 'WrongAnswer' },
      ],
    };

    const result = await service.submitAnswers(submission);
    
    expect(result.correctCount).toEqual(0);
    expect(result.scorePercentage).toEqual(0);
  });
});
