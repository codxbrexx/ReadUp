import type {
  HabitGoalKind,
  HabitStrand,
  RecordHabitEventRequest,
  UpdateHabitGoalRequest,
} from '@readup/types';
import { Transform } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { DOC_ID_PATTERN } from '../common/pipes/doc-id.pipe';

export const HABIT_GOAL_KINDS: HabitGoalKind[] = ['MINUTES', 'ACTIVITIES', 'DAYS'];
export const HABIT_STRANDS: HabitStrand[] = [
  'READING',
  'COMPREHENSION',
  'FLUENCY',
  'SPELLING',
  'VOCABULARY',
  'BOOKS',
];

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateHabitGoalDto implements UpdateHabitGoalRequest {
  @IsIn(HABIT_GOAL_KINDS)
  goalKind: HabitGoalKind;

  @IsInt()
  @Min(1)
  @Max(240)
  targetValue: number;

  @IsArray()
  @ArrayMinSize(1)
  @IsIn(HABIT_STRANDS, { each: true })
  eligibleStrands: HabitStrand[];

  @IsBoolean()
  paused: boolean;

  @IsBoolean()
  hideStreak: boolean;

  @Transform(trim)
  @IsString()
  @MaxLength(64)
  timezone: string;
}

export class RecordHabitEventDto implements RecordHabitEventRequest {
  @Matches(DOC_ID_PATTERN)
  eventId: string;

  @IsIn(HABIT_STRANDS)
  strand: HabitStrand;

  @IsInt()
  @Min(0)
  @Max(120)
  minutes: number;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'localDate must use YYYY-MM-DD format.' })
  localDate: string;

  @Transform(trim)
  @IsString()
  @Length(1, 120)
  label: string;
}
