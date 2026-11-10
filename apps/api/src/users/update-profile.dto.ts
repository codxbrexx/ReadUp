import { READING_LEVELS, type LevelSlug } from '@readup/reading-engine';
import type { ReadingGoal, UpdateProfileRequest } from '@readup/types';
import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, Length, Max, MaxLength, Min } from 'class-validator';

export const READING_GOALS: ReadingGoal[] = ['SPEED', 'COMPREHENSION', 'BALANCED'];
export const LEVEL_SLUGS: LevelSlug[] = READING_LEVELS.map((level) => level.slug);

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateProfileDto implements UpdateProfileRequest {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @Length(1, 60)
  name?: string;

  @IsOptional()
  @IsIn(READING_GOALS)
  goal?: ReadingGoal;

  /** Training pace for Pacer and Flash modes. */
  @IsOptional()
  @IsInt()
  @Min(60)
  @Max(1000)
  targetWpm?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(120)
  dailyGoalMinutes?: number;

  /** IANA time zone, e.g. "Asia/Karachi". */
  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;

  @IsOptional()
  @IsIn(LEVEL_SLUGS)
  levelSlug?: LevelSlug;

  @IsOptional()
  @IsBoolean()
  completeOnboarding?: boolean;
}
