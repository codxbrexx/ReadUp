import type { FluencyRunKind, RecordFluencyRunRequest } from '@readup/types';
import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsString, Length, Matches, Max, Min } from 'class-validator';
import { DOC_ID_PATTERN } from '../common/pipes/doc-id.pipe';

export const FLUENCY_RUN_KINDS: FluencyRunKind[] = ['PHRASE_REREAD', 'ORAL_PRACTICE'];
const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class RecordFluencyRunDto implements RecordFluencyRunRequest {
  @Matches(DOC_ID_PATTERN)
  runId: string;

  @Matches(DOC_ID_PATTERN)
  packId: string;

  @Transform(trim)
  @IsString()
  @Length(1, 140)
  title: string;

  @Transform(trim)
  @IsString()
  @Length(1, 24)
  band: string;

  @IsIn(FLUENCY_RUN_KINDS)
  kind: FluencyRunKind;

  @IsInt()
  @Min(1)
  @Max(50)
  passNumber: number;

  @IsInt()
  @Min(0)
  @Max(3_600_000)
  durationMs: number;

  @IsInt()
  @Min(0)
  @Max(100)
  replays: number;

  @IsBoolean()
  comprehensionCorrect: boolean;

  @IsBoolean()
  isTransfer: boolean;
}
