# ReadUp Phase 1 — Backend & Frontend App Initialization

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Initialize `apps/api` (NestJS backend) and `apps/web` (Next.js frontend) as separate apps inside the monorepo, set up Prisma schema, and make the project runnable.

**Architecture:** Turborepo monorepo with pnpm workspaces. `apps/web` = Next.js 14 + TypeScript + Tailwind + shadcn/ui. `apps/api` = NestJS + TypeScript + Prisma + PostgreSQL.

**Tech Stack:** Next.js 14, NestJS 10, TypeScript 5, Prisma, PostgreSQL, Tailwind CSS, shadcn/ui, pnpm, Turborepo

---

### Task 1: Initialize NestJS Backend (`apps/api`)

**Files:**
- Create: `apps/api/` (via NestJS CLI)
- Modify: `ReadUp/package.json` (workspaces already set)

- [ ] **Step 1: Scaffold NestJS app**

```bash
cd /home/codxbrexx/projects/Read_Up/ReadUp
pnpm dlx @nestjs/cli new api --package-manager pnpm --skip-git
mv api apps/api
```

- [ ] **Step 2: Verify app starts**

```bash
cd apps/api && pnpm run start:dev
```
Expected: NestJS server running on port 3001

- [ ] **Step 3: Update port to 3001**

Edit `apps/api/src/main.ts`:
```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  await app.listen(3001);
  console.log('ReadUp API running on http://localhost:3001/api');
}
bootstrap();
```

- [ ] **Step 4: Commit**

```bash
git add apps/api
git commit -m "feat(api): scaffold nestjs backend app"
```

---

### Task 2: Initialize Next.js Frontend (`apps/web`)

**Files:**
- Create: `apps/web/` (via create-next-app)

- [ ] **Step 1: Scaffold Next.js app**

```bash
cd /home/codxbrexx/projects/Read_Up/ReadUp
pnpm dlx create-next-app@latest apps/web --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git
```

- [ ] **Step 2: Verify dev server starts**

```bash
cd apps/web && pnpm run dev
```
Expected: Next.js app running on http://localhost:3000

- [ ] **Step 3: Install Framer Motion and Zustand**

```bash
cd apps/web
pnpm add framer-motion zustand axios react-hook-form zod @hookform/resolvers
pnpm add -D @types/node
```

- [ ] **Step 4: Configure font (Plus Jakarta Sans)**

Edit `apps/web/src/app/layout.tsx`:
```typescript
import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
});

export const metadata: Metadata = {
  title: 'ReadUp — English Reading Practice',
  description: 'Improve your English reading speed, comprehension, and vocabulary with ReadUp.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${plusJakarta.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 5: Update globals.css with design tokens**

Edit `apps/web/src/app/globals.css`:
```css
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --primary: #4F46E5;
  --secondary: #818CF8;
  --cta: #F97316;
  --background: #EEF2FF;
  --text: #1E1B4B;
  --font-plus-jakarta: 'Plus Jakarta Sans', sans-serif;
}

body {
  font-family: var(--font-plus-jakarta);
  background-color: var(--background);
  color: var(--text);
}
```

- [ ] **Step 6: Commit**

```bash
cd /home/codxbrexx/projects/Read_Up/ReadUp
git add apps/web
git commit -m "feat(web): scaffold nextjs frontend with design system tokens"
```

---

### Task 3: Install shadcn/ui in Frontend

**Files:**
- Modify: `apps/web/` (shadcn setup)

- [ ] **Step 1: Initialize shadcn/ui**

```bash
cd apps/web
pnpm dlx shadcn@latest init -d
```
Choose: Style=Default, Base color=Indigo, CSS variables=Yes

- [ ] **Step 2: Add initial components**

```bash
pnpm dlx shadcn@latest add button card badge input label separator skeleton toast
```

- [ ] **Step 3: Verify components exist**

```bash
ls src/components/ui/
```
Expected: button.tsx, card.tsx, badge.tsx, input.tsx, etc.

- [ ] **Step 4: Commit**

```bash
git add apps/web/src/components/ui apps/web/components.json
git commit -m "feat(web): add shadcn/ui component library"
```

---

### Task 4: Setup Prisma Schema (`apps/api`)

**Files:**
- Create: `apps/api/prisma/schema.prisma`
- Create: `apps/api/.env`

- [ ] **Step 1: Install Prisma in backend**

```bash
cd apps/api
pnpm add @prisma/client
pnpm add -D prisma
pnpm dlx prisma init
```

- [ ] **Step 2: Write schema.prisma**

Edit `apps/api/prisma/schema.prisma`:
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           String    @id @default(cuid())
  name         String
  email        String    @unique
  passwordHash String
  role         Role      @default(USER)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  sessions     PracticeSession[]
  savedWords   SavedVocabulary[]
  progress     ProgressRecord[]
}

enum Role {
  USER
  ADMIN
}

model ReadingLevel {
  id          String    @id @default(cuid())
  name        String    @unique
  order       Int
  description String

  passages    Passage[]
  progress    ProgressRecord[]
}

model Passage {
  id                  String    @id @default(cuid())
  title               String
  content             String
  levelId             String
  estimatedReadingTime Int
  difficultyTag       String
  published           Boolean   @default(false)
  createdAt           DateTime  @default(now())

  level     ReadingLevel       @relation(fields: [levelId], references: [id])
  sessions  PracticeSession[]
  questions QuizQuestion[]
}

model QuizQuestion {
  id            String   @id @default(cuid())
  passageId     String
  questionText  String
  options       String[]
  correctAnswer String

  passage Passage @relation(fields: [passageId], references: [id])
}

model PracticeSession {
  id                String   @id @default(cuid())
  userId            String
  passageId         String
  startTime         DateTime
  endTime           DateTime?
  speedSetting      Int
  totalWords        Int
  readingTime       Int?
  accuracyScore     Float?
  comprehensionScore Float?

  user    User    @relation(fields: [userId], references: [id])
  passage Passage @relation(fields: [passageId], references: [id])
}

model VocabularyWord {
  id             String @id @default(cuid())
  word           String @unique
  meaning        String
  example        String
  difficultyLevel String

  savedBy SavedVocabulary[]
}

model SavedVocabulary {
  id               String   @id @default(cuid())
  userId           String
  vocabularyWordId String
  createdAt        DateTime @default(now())

  user  User           @relation(fields: [userId], references: [id])
  word  VocabularyWord @relation(fields: [vocabularyWordId], references: [id])

  @@unique([userId, vocabularyWordId])
}

model ProgressRecord {
  id                String   @id @default(cuid())
  userId            String
  levelId           String
  sessionsCompleted Int      @default(0)
  avgSpeed          Float    @default(0)
  avgAccuracy       Float    @default(0)
  updatedAt         DateTime @updatedAt

  user  User         @relation(fields: [userId], references: [id])
  level ReadingLevel @relation(fields: [levelId], references: [id])

  @@unique([userId, levelId])
}
```

- [ ] **Step 3: Add .env example**

Create `apps/api/.env.example`:
```
DATABASE_URL="postgresql://user:password@localhost:5432/readup_db"
JWT_SECRET="your-secret-key-here"
PORT=3001
```

- [ ] **Step 4: Commit schema (without .env)**

```bash
cd /home/codxbrexx/projects/Read_Up/ReadUp
echo "apps/api/.env" >> .gitignore
git add apps/api/prisma apps/api/.env.example
git commit -m "database: add prisma schema with all entities"
```

---

### Task 5: Setup Turborepo Dev Pipeline

**Files:**
- Modify: `ReadUp/turbo.json`
- Modify: `ReadUp/package.json`

- [ ] **Step 1: Update turbo.json for both apps**

Edit `ReadUp/turbo.json`:
```json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "lint": {},
    "type-check": {}
  }
}
```

- [ ] **Step 2: Verify both apps run together**

```bash
cd /home/codxbrexx/projects/Read_Up/ReadUp
pnpm run dev
```
Expected: Both Next.js (3000) and NestJS (3001) start

- [ ] **Step 3: Commit**

```bash
git add turbo.json
git commit -m "setup: configure turborepo dev pipeline for both apps"
```

---

### Task 6: Push Everything to GitHub

- [ ] **Step 1: Review all changes**

```bash
git status
git log --oneline -5
```

- [ ] **Step 2: Push to main**

```bash
git push origin main
```

- [ ] **Step 3: Verify on GitHub**

Open https://github.com/codxbrexx/ReadUp — confirm all files are visible.
