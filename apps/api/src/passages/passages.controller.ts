import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Paginated, PassageDetail, PassageSummary, QuizGrade, QuizQuestion } from '@readup/types';
import { type AuthUser, CurrentUser, Public } from '../common/decorators/auth.decorators';
import { DocIdPipe } from '../common/pipes/doc-id.pipe';
import { AnswerSheetDto, PassageQueryDto } from './dto/passages.dto';
import { PassagesService } from './passages.service';

@ApiTags('passages')
@Controller('passages')
export class PassagesController {
  constructor(private readonly passages: PassagesService) {}

  /** Published passages, filterable and paginated. */
  @Public()
  @Get()
  list(@Query() query: PassageQueryDto): Promise<Paginated<PassageSummary>> {
    return this.passages.list(query);
  }

  @Public()
  @Get('topics')
  topics(): Promise<string[]> {
    return this.passages.topics();
  }

  /** The next passage the signed-in user should read. `null` when the library is empty. */
  @ApiBearerAuth()
  @Get('recommended')
  async recommended(@CurrentUser() user: AuthUser): Promise<{ passage: PassageSummary | null }> {
    return { passage: await this.passages.recommended(user) };
  }

  /** Passage text plus the glossary of dictionary words it contains. */
  @Public()
  @Get(':id')
  detail(@Param('id', DocIdPipe) id: string): Promise<PassageDetail> {
    return this.passages.detail(id);
  }

  /** Quiz questions without answers. */
  @Public()
  @Get(':id/questions')
  questions(@Param('id', DocIdPipe) id: string): Promise<QuizQuestion[]> {
    return this.passages.questions(id);
  }

  /** Grades answers without saving them (guest mode). */
  @Public()
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @HttpCode(HttpStatus.OK)
  @Post(':id/questions/check')
  check(@Param('id', DocIdPipe) id: string, @Body() body: AnswerSheetDto): Promise<QuizGrade> {
    return this.passages.check(id, body.answers);
  }
}
