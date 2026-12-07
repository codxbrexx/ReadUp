import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { ComprehensionAttempt, ComprehensionSummary } from '@readup/types';
import { type AuthUser, CurrentUser } from '../common/decorators/auth.decorators';
import { CreateComprehensionAttemptDto } from './comprehension.dto';
import { ComprehensionService } from './comprehension.service';

@ApiTags('comprehension')
@ApiBearerAuth()
@Controller('comprehension')
export class ComprehensionController {
  constructor(private readonly comprehension: ComprehensionService) {}

  @Get('attempts')
  @ApiOperation({ summary: 'List Phase 5 comprehension attempts and strand summary for the learner' })
  getSummary(@CurrentUser() user: AuthUser): Promise<ComprehensionSummary> {
    return this.comprehension.getSummary(user);
  }

  @Post('attempts')
  @ApiOperation({ summary: 'Record a Phase 5 comprehension lab attempt idempotently by attemptId' })
  recordAttempt(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateComprehensionAttemptDto,
  ): Promise<ComprehensionAttempt> {
    return this.comprehension.recordAttempt(user, dto);
  }
}
