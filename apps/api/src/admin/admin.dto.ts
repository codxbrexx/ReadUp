import type { CefrLevel, LevelSlug } from '@readup/reading-engine';
import type { AdminPassageInput, DictionaryWordInput } from '@readup/types';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { DOC_ID_PATTERN } from '../common/pipes/doc-id.pipe';
import { DICTIONARY_WORD_PATTERN } from '../repositories/dictionary.repository';
import { LEVEL_SLUGS } from '../users/update-profile.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const trimEach = ({ value }: { value: unknown }) =>
  Array.isArray(value)
    ? value.map((item: unknown) => (typeof item === 'string' ? item.trim() : item))
    : value;
const lowerTrim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim().toLowerCase() : value;

export const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const MIN_PUBLISHED_QUESTIONS = 3;
export const MAX_QUESTIONS = 5;

export class AnalyzeDto {
  @IsString()
  @MaxLength(20_000)
  content: string;
}

export class AdminQuestionDto {
  /** Keep the id when editing so in-progress sessions can still be graded. */
  @IsOptional()
  @Matches(DOC_ID_PATTERN)
  id?: string;

  @Transform(trim)
  @IsString()
  @Length(5, 300)
  prompt: string;

  /** Two options for true/false, three or four for multiple choice. */
  @Transform(trimEach)
  @IsArray()
  @ArrayMinSize(2)
  @ArrayMaxSize(4)
  @IsString({ each: true })
  @Length(1, 200, { each: true })
  options: string[];

  @IsInt()
  @Min(0)
  @Max(3)
  correctIndex: number;

  @Transform(trim)
  @IsString()
  @MaxLength(500)
  explanation: string;
}

export class AdminPassageDto implements AdminPassageInput {
  @Transform(trim)
  @IsString()
  @Length(3, 120)
  title: string;

  @Transform(trim)
  @IsString()
  @Length(10, 300)
  summary: string;

  @Transform(trim)
  @IsString()
  @Length(2, 40)
  topic: string;

  /** Paragraphs are separated by a blank line. */
  @Transform(trim)
  @IsString()
  @Length(50, 20_000)
  content: string;

  /** Omit to use the level suggested by the difficulty engine. */
  @IsOptional()
  @IsIn(LEVEL_SLUGS)
  levelSlug?: LevelSlug;

  @IsBoolean()
  published: boolean;

  @IsArray()
  @ArrayMaxSize(MAX_QUESTIONS)
  @ValidateNested({ each: true })
  @Type(() => AdminQuestionDto)
  questions: AdminQuestionDto[];
}

export class DictionaryWordDto implements DictionaryWordInput {
  /** Base (dictionary) form, lower-case. */
  @Transform(lowerTrim)
  @Matches(DICTIONARY_WORD_PATTERN, { message: 'word must be a single lower-case English word' })
  word: string;

  @Transform(trim)
  @IsString()
  @Length(1, 30)
  partOfSpeech: string;

  @Transform(trim)
  @IsString()
  @Length(3, 300)
  meaning: string;

  @Transform(trim)
  @IsString()
  @Length(3, 300)
  example: string;

  @IsOptional()
  @IsIn([...CEFR_LEVELS, null])
  cefr?: CefrLevel | null;
}

export class AdminListQueryDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(100)
  search?: string;
}
