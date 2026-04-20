import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { LevelsModule } from './levels/levels.module';
import { PassagesModule } from './passages/passages.module';
import { QuizModule } from './quiz/quiz.module';
import { PracticeModule } from './practice/practice.module';

@Module({
  imports: [PrismaModule, AuthModule, UsersModule, LevelsModule, PassagesModule, QuizModule, PracticeModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
