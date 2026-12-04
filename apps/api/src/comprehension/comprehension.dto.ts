import type {
  ComprehensionActivityType,
  ComprehensionSupportMode,
  CreateComprehensionAttemptRequest,
} from '@readup/types';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  Validate,
  type ValidatorConstraintInterface,
  ValidatorConstraint,
} from 'class-validator';
import { DOC_ID_PATTERN } from '../common/pipes/doc-id.pipe';

function isFirestoreSafe(value: unknown, insideArray = false, depth = 0): boolean {
  if (depth > 8) return false;
  if (value === null || value === undefined) return true;
  const kind = typeof value;
  if (kind === 'string' || kind === 'boolean') return true;
  if (kind === 'number') return Number.isFinite(value);
  if (Array.isArray(value)) {
    // Firestore rejects arrays directly containing nested arrays.
    if (insideArray) return false;
    return value.every((item) => isFirestoreSafe(item, true, depth + 1));
  }
  if (kind === 'object') {
    return Object.values(value as Record<string, unknown>).every((v) => isFirestoreSafe(v, false, depth + 1));
  }
  return false;
}

@ValidatorConstraint({ name: 'firestoreSafeDetails', async: false })
class FirestoreSafeDetailsConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    if (value === undefined) return true;
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
    return isFirestoreSafe(value);
  }

  defaultMessage(): string {
    return 'details cannot contain nested arrays or unsupported values.';
  }
}

export const COMPREHENSION_ACTIVITY_TYPES: ComprehensionActivityType[] = [
  'LITERAL',
  'INFERENCE',
  'SEQUENCE',
  'SUMMARY',
  'COMPARE',
  'EXHIBIT',
];

export const COMPREHENSION_SUPPORT_MODES: ComprehensionSupportMode[] = ['INDEPENDENT', 'SUPPORTED'];

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateComprehensionAttemptDto implements CreateComprehensionAttemptRequest {
  @Matches(DOC_ID_PATTERN, {
    message: 'attemptId must contain 1–128 alphanumeric, underscore, or hyphen characters.',
  })
  attemptId: string;

  @IsIn(COMPREHENSION_ACTIVITY_TYPES)
  activityType: ComprehensionActivityType;

  @Matches(DOC_ID_PATTERN)
  itemId: string;

  @Transform(trim)
  @IsString()
  @Length(1, 32)
  itemVersion: string;

  @Transform(trim)
  @IsString()
  @Length(1, 24)
  band: string;

  @Transform(trim)
  @IsString()
  @Length(1, 140)
  title: string;

  @IsIn(COMPREHENSION_SUPPORT_MODES)
  supportMode: ComprehensionSupportMode;

  @IsBoolean()
  passed: boolean;

  @Transform(trim)
  @IsString()
  @MaxLength(80)
  scoreLabel: string;

  @IsOptional()
  @IsObject()
  @Validate(FirestoreSafeDetailsConstraint)
  details?: Record<string, unknown>;
}
