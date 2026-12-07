import { Body, Controller, Get, HttpCode, HttpStatus, Module, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Paginated, PracticeSession, SessionResult, StartedSession } from '@readup/types';
import { type AuthUser, CurrentUser } from '../common/decorators/auth.decorators';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { DocIdPipe } from '../common/pipes/doc-id.pipe';
import { CompleteSessionDto, StartSessionDto } from './practice.dto';
import { PracticeService } from './practice.service';

@ApiTags('practice')
@ApiBearerAuth()
@Controller('practice/sessions')
export class PracticeController {
  constructor(private readonly practice: PracticeService) {}

  /** Starts the server clock for a reading session. */
  @Post()
  start(@CurrentUser() user: AuthUser, @Body() dto: StartSessionDto): Promise<StartedSession> {
    return this.practice.start(user, dto);
  }

  /** Submits reading time and quiz answers; returns metrics, graded answers and advice. */
  @HttpCode(HttpStatus.OK)
  @Post(':id/complete')
  complete(
    @CurrentUser() user: AuthUser,
    @Param('id', DocIdPipe) id: string,
    @Body() dto: CompleteSessionDto,
  ): Promise<SessionResult> {
    return this.practice.complete(user, id, dto);
  }

  /** Completed sessions, most recent first. */
  @Get()
  list(
    @CurrentUser() user: AuthUser,
    @Query() query: PaginationQueryDto,
  ): Promise<Paginated<PracticeSession>> {
    return this.practice.list(user, query);
  }

  @Get(':id')
  get(@CurrentUser() user: AuthUser, @Param('id', DocIdPipe) id: string): Promise<PracticeSession> {
    return this.practice.get(user, id);
  }
}

@Module({
  controllers: [PracticeController],
  providers: [PracticeService],
})
export class PracticeModule {}
