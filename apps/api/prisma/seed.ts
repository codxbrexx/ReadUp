import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log(`Start seeding...`);
  
  const levels = [
    { name: 'Starter', order: 1, description: 'CEFR A1. Basic vocabulary and simple sentences.' },
    { name: 'Basic', order: 2, description: 'CEFR A2. Everyday language and straightforward information.' },
    { name: 'Intermediate', order: 3, description: 'CEFR B1-B2. More complex texts and abstract concepts.' },
    { name: 'Advanced', order: 4, description: 'CEFR C1-C2. Sophisticated vocabulary and intricate topics.' },
  ];

  for (const level of levels) {
    await prisma.readingLevel.upsert({
      where: { name: level.name },
      update: {},
      create: level,
    });
  }
  
  const intermediateLevel = await prisma.readingLevel.findUnique({ where: { name: 'Intermediate' } });
  
  if (intermediateLevel) {
    const defaultPassageText = `The human brain is one of the most complex structures in the known universe. With approximately 86 billion neurons, it controls everything from our heart rate to our most intricate thoughts and emotions. Despite its relatively small size, making up only about 2% of a person's body weight, the brain consumes a massive 20% of the body's energy. This dense network uses electrical impulses and chemical signals to transmit information across different regions. Understanding the brain remains one of the greatest frontiers in modern science, unlocking mysteries related to consciousness, memory, and neurological diseases.`;
    
    const passage = await prisma.passage.upsert({
      where: { id: '00000000-0000-0000-0000-000000000001' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000001',
        title: 'The Enigma of the Human Brain',
        content: defaultPassageText,
        difficultyScore: 40.5,
        wordCount: 81,
        levelId: intermediateLevel.id,
      }
    });
    
    // Seed sample quiz questions
    const questions = [
      {
        passageId: passage.id,
        questionText: 'How much of the body\'s energy does the brain consume?',
        options: ['2%', '10%', '20%', '50%'],
        correctAnswer: '20%'
      },
      {
        passageId: passage.id,
        questionText: 'Approximately how many neurons does the human brain have?',
        options: ['86 million', '86 billion', '2 billion', '100 million'],
        correctAnswer: '86 billion'
      }
    ];

    for (const q of questions) {
      // Find question by text to avoid duplicating on re-seed
      const existing = await prisma.quizQuestion.findFirst({ where: { questionText: q.questionText }});
      if (!existing) {
        await prisma.quizQuestion.create({ data: q });
      }
    }
  }

  // Create an Admin user
  const adminEmail = 'admin@readup.local';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  
  if (!existingAdmin) {
    // We can't easily import bcrypt at the top level without causing build issues if the dependency isn't in scope of seed.ts directly,
    // so we'll just require it inline since this is a local seed file.
    const bcrypt = require('bcrypt');
    const passwordHash = await bcrypt.hash('admin123', 10);
    
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: 'Super Admin',
        passwordHash,
        role: 'ADMIN',
      }
    });
  }

  console.log(`Seeding finished.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
