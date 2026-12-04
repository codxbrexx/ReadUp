import type { LevelSlug } from '@readup/reading-engine';
import type { PassageDurationFilter, PassageQuery, PassageSortOption, QuizAnswer } from '@readup/types';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { LEVEL_SLUGS } from '../../users/update-profile.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

const DURATION_FILTERS: PassageDurationFilter[] = ['quick', 'standard', 'indepth'];
const SORT_OPTIONS: PassageSortOption[] = [
  'default',
  'shortest',
  'longest',
  'words-asc',
  'words-desc',
  'alpha',
];

export class PassageQueryDto extends PaginationQueryDto implements PassageQuery {
  @IsOptional()
  @IsIn(LEVEL_SLUGS)
  level?: LevelSlug;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(40)
  topic?: string;

  /** Matches title, summary and topic. */
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  search?: string;

  @IsOptional()
  @IsIn(DURATION_FILTERS)
  duration?: PassageDurationFilter;

  @IsOptional()
  @IsIn(SORT_OPTIONS)
  sort?: PassageSortOption;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(2000)
  ids?: string;
}

export class QuizAnswerDto implements QuizAnswer {
  @IsString()
  @Length(1, 64)
  questionId: string;

  @IsInt()
  @Min(0)
  @Max(9)
  selectedIndex: number;
}

export class AnswerSheetDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => QuizAnswerDto)
  answers: QuizAnswerDto[];
}
