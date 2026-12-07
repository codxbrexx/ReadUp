import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { FluencyRun, FluencySummary } from '@readup/types';
import { type AuthUser, CurrentUser } from '../common/decorators/auth.decorators';
import { RecordFluencyRunDto } from './fluency.dto';
import { FluencyService } from './fluency.service';

@ApiTags('fluency')
@ApiBearerAuth()
@Controller('fluency')
export class FluencyController {
  constructor(private readonly fluency: FluencyService) {}

  @Get('runs')
  @ApiOperation({ summary: 'List phrase rereading, transfer, and optional oral practice runs' })
  getSummary(@CurrentUser() user: AuthUser): Promise<FluencySummary> {
    return this.fluency.getSummary(user);
  }

  @Post('runs')
  @ApiOperation({ summary: 'Record a fluency or oral practice run idempotently by runId' })
  recordRun(@CurrentUser() user: AuthUser, @Body() dto: RecordFluencyRunDto): Promise<FluencyRun> {
    return this.fluency.recordRun(user, dto);
  }
}
