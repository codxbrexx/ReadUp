import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AdminModule } from './admin/admin.module';
import { BooksModule } from './books/books.module';
import { AdminGuard } from './common/guards/admin.guard';
import { FirebaseAuthGuard } from './common/guards/firebase-auth.guard';
import { ComprehensionModule } from './comprehension/comprehension.module';
import { FluencyModule } from './fluency/fluency.module';
import { HabitsModule } from './habits/habits.module';
import { APP_CONFIG, type AppConfig, loadConfig } from './config/env';
import { FirebaseModule } from './firebase/firebase.module';
import { HealthController } from './health/health.controller';
import { PassagesModule } from './passages/passages.module';
import { PracticeModule } from './practice/practice.module';
import { ProgressModule } from './progress/progress.module';
import { RepositoriesModule } from './repositories/repositories.module';
import { UsersModule } from './users/users.module';
import { VocabularyModule } from './vocabulary/vocabulary.module';

@Module({
  imports: [
    // Loads .env into process.env and fails fast on invalid configuration.
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: process.env.NODE_ENV === 'test',
      validate: (env) => (loadConfig(env), env),
    }),
    FirebaseModule,
    ThrottlerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => [{ ttl: 60_000, limit: config.throttleLimit }],
    }),
    RepositoriesModule,
    UsersModule,
    PassagesModule,
    PracticeModule,
    ProgressModule,
    VocabularyModule,
    ComprehensionModule,
    BooksModule,
    FluencyModule,
    HabitsModule,
    AdminModule,
  ],
  controllers: [HealthController],
  providers: [
    // Order matters: rate limit first, then authenticate, then authorise.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: FirebaseAuthGuard },
    { provide: APP_GUARD, useClass: AdminGuard },
  ],
})
export class AppModule {}
