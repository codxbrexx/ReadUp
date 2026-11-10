import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { READING_LEVELS } from '@readup/reading-engine';
import type { ReadingLevel } from '@readup/types';
import { Public } from '../common/decorators/auth.decorators';

/** Levels are product constants shared with the engine, so they are not stored in Firestore. */
@ApiTags('levels')
@Controller('levels')
export class LevelsController {
  @Public()
  @Get()
  list(): ReadingLevel[] {
    return READING_LEVELS.map((level) => ({ ...level }));
  }
}
