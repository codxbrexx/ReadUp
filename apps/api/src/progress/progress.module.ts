import { Controller, Get, Module } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { ProgressOverview } from '@readup/types';
import { type AuthUser, CurrentUser } from '../common/decorators/auth.decorators';
import { ProgressService } from './progress.service';

@ApiTags('progress')
@ApiBearerAuth()
@Controller('progress')
export class ProgressController {
  constructor(private readonly progress: ProgressService) {}

  /** Summary, streaks, trend, 30-day activity, per-level stats and the current recommendation. */
  @Get()
  overview(@CurrentUser() user: AuthUser): Promise<ProgressOverview> {
    return this.progress.overview(user);
  }
}

@Module({
  controllers: [ProgressController],
  providers: [ProgressService],
  exports: [ProgressService],
})
export class ProgressModule {}
