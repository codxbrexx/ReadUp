import type { SaveBookProgressRequest } from '@readup/types';
import { Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class SaveBookProgressDto implements SaveBookProgressRequest {
  @Transform(trim)
  @IsString()
  @Length(1, 32)
  version: string;

  @IsInt()
  @Min(0)
  @Max(100)
  activeChapterIndex: number;

  @IsInt()
  @Min(0)
  @Max(500)
  activeParagraphIndex: number;

  @IsOptional()
  @IsBoolean()
  confirmChapter?: boolean;

  @IsOptional()
  @IsBoolean()
  markFinished?: boolean;
}
