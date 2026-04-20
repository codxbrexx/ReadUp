import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log(`Start seeding...`);
  
  const levels = [
    {
      name: 'Starter',
      order: 1,
      description: 'CEFR A1. Basic vocabulary and simple sentences.',
    },
    {
      name: 'Basic',
      order: 2,
      description: 'CEFR A2. Everyday language and straightforward information.',
    },
    {
      name: 'Intermediate',
      order: 3,
      description: 'CEFR B1-B2. More complex texts and abstract concepts.',
    },
    {
      name: 'Advanced',
      order: 4,
      description: 'CEFR C1-C2. Sophisticated vocabulary and intricate topics.',
    },
  ];

  for (const level of levels) {
    const createdLevel = await prisma.readingLevel.upsert({
      where: { name: level.name },
      update: {},
      create: level,
    });
    console.log(`Created reading level: ${createdLevel.name}`);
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
