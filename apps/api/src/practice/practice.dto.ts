import { MAX_ACTIVE_MS } from '@readup/reading-engine';
import type { CompleteSessionRequest, PracticeMode, StartSessionRequest } from '@readup/types';
import { IsIn, IsInt, IsOptional, Matches, Max, Min } from 'class-validator';
import { DOC_ID_PATTERN } from '../common/pipes/doc-id.pipe';
import { AnswerSheetDto } from '../passages/dto/passages.dto';

export const PRACTICE_MODES: PracticeMode[] = ['MEASURE', 'PACER', 'FLASH', 'SCROLL'];

export class StartSessionDto implements StartSessionRequest {
  @Matches(DOC_ID_PATTERN)
  passageId: string;

  @IsIn(PRACTICE_MODES)
  mode: PracticeMode;

  /** Pace used in Pacer and Flash modes. */
  @IsOptional()
  @IsInt()
  @Min(60)
  @Max(1000)
  targetWpm?: number;
}

export class CompleteSessionDto extends AnswerSheetDto implements CompleteSessionRequest {
  /** Time spent reading with the clock running (pauses excluded). */
  @IsInt()
  @Min(0)
  @Max(MAX_ACTIVE_MS)
  activeDurationMs: number;
}
