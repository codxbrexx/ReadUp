import { Body, Controller, Get, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { HabitEvent, HabitGoalConfig, HabitSummary } from '@readup/types';
import { type AuthUser, CurrentUser } from '../common/decorators/auth.decorators';
import { RecordHabitEventDto, UpdateHabitGoalDto } from './habits.dto';
import { HabitsService } from './habits.service';

@ApiTags('habits')
@ApiBearerAuth()
@Controller('habits')
export class HabitsController {
  constructor(private readonly habits: HabitsService) {}

  @Get()
  @ApiOperation({ summary: 'Read current learner habit goal, eligible progress, and return gap status' })
  summary(@CurrentUser() user: AuthUser): Promise<HabitSummary> {
    return this.habits.getSummary(user);
  }

  @Put()
  @ApiOperation({
    summary: 'Update learner reading habit goal, eligible strands, pause, or neutral streak setting',
  })
  update(@CurrentUser() user: AuthUser, @Body() dto: UpdateHabitGoalDto): Promise<HabitGoalConfig> {
    return this.habits.updateConfig(user, dto);
  }

  @Post('events')
  @ApiOperation({ summary: 'Record a deduplicated habit completion event idempotently by eventId' })
  recordEvent(@CurrentUser() user: AuthUser, @Body() dto: RecordHabitEventDto): Promise<HabitEvent> {
    return this.habits.recordEvent(user, dto);
  }
}
