import type { ReviewRequest, SaveWordRequest } from '@readup/types';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, Length, Matches } from 'class-validator';
import { DOC_ID_PATTERN } from '../common/pipes/doc-id.pipe';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class LookupQueryDto {
  @Transform(trim)
  @IsString()
  @Length(1, 60)
  word: string;
}

export class SaveWordDto implements SaveWordRequest {
  /** Any inflected form; it is resolved to its dictionary entry. */
  @Transform(trim)
  @IsString()
  @Length(1, 60)
  word: string;

  @IsOptional()
  @Matches(DOC_ID_PATTERN)
  sourcePassageId?: string;
}

export class ReviewDto implements ReviewRequest {
  @IsBoolean()
  correct: boolean;
}
