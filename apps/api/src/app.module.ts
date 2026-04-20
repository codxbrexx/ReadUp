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
import { VocabularyModule } from './vocabulary/vocabulary.module';
import { ProgressModule } from './progress/progress.module';
import { AdminModule } from './admin/admin.module';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';

@Module({
  imports: [
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => {
        const store = await redisStore({
          socket: {
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379', 10),
          },
          ttl: 300000,
        });
        return { store: store as any };
      },
    }),
    PrismaModule, 
    AuthModule, 
    UsersModule, 
    LevelsModule, 
    PassagesModule, 
    QuizModule, 
    PracticeModule, 
    VocabularyModule, 
    ProgressModule, 
    AdminModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
