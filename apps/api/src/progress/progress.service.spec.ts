import { Test, TestingModule } from '@nestjs/testing';
import { ProgressService } from './progress.service';
import { PrismaService } from '../prisma/prisma.service';

const mockPrismaService = {
  progressRecord: {
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
  },
};

describe('ProgressService', () => {
  let service: ProgressService;
  let prisma: any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProgressService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ProgressService>(ProgressService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create new progress if none exists', async () => {
    prisma.progressRecord.findUnique.mockResolvedValue(null);
    prisma.progressRecord.create.mockResolvedValue({ id: '1' });

    await service.updateProgress('u1', 'l1', 250, 95);

    expect(prisma.progressRecord.create).toHaveBeenCalledWith({
      data: {
        userId: 'u1',
        levelId: 'l1',
        sessionsCompleted: 1,
        avgSpeed: 250,
        avgAccuracy: 95,
      },
    });
  });

  it('should calculate moving average correctly for existing progress', async () => {
    prisma.progressRecord.findUnique.mockResolvedValue({
      id: 'existing-id',
      userId: 'u1',
      levelId: 'l1',
      sessionsCompleted: 4,
      avgSpeed: 200,   // Total historically: 200 * 4 = 800
      avgAccuracy: 90, // Total historically: 90 * 4 = 360
    });
    
    prisma.progressRecord.update.mockResolvedValue({ id: 'existing-id' });

    // Next WPM = 300. Next Acc = 100
    // Total Sessions = 5
    // New speed: (800 + 300) / 5 = 220
    // New Acc: (360 + 100) / 5 = 92
    
    await service.updateProgress('u1', 'l1', 300, 100);

    expect(prisma.progressRecord.update).toHaveBeenCalledWith({
      where: { id: 'existing-id' },
      data: {
        sessionsCompleted: 5,
        avgSpeed: 220,
        avgAccuracy: 92,
      },
    });
  });
});
