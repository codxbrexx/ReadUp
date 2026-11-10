import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Module,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { DictionaryWord, SavedWord, SavedWordList } from '@readup/types';
import { type AuthUser, CurrentUser, Public } from '../common/decorators/auth.decorators';
import { DocIdPipe } from '../common/pipes/doc-id.pipe';
import { LookupQueryDto, ReviewDto, SaveWordDto } from './vocabulary.dto';
import { VocabularyService } from './vocabulary.service';

@ApiTags('vocabulary')
@Controller('vocabulary')
export class VocabularyController {
  constructor(private readonly vocabulary: VocabularyService) {}

  /** Dictionary look-up that understands inflected forms ("cities" → "city"). */
  @Public()
  @Get('lookup')
  lookup(@Query() query: LookupQueryDto): Promise<DictionaryWord> {
    return this.vocabulary.lookup(query.word);
  }

  @ApiBearerAuth()
  @Get('saved')
  list(@CurrentUser() user: AuthUser): Promise<SavedWordList> {
    return this.vocabulary.list(user);
  }

  @ApiBearerAuth()
  @Post('saved')
  save(@CurrentUser() user: AuthUser, @Body() dto: SaveWordDto): Promise<SavedWord> {
    return this.vocabulary.save(user, dto);
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('saved/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id', DocIdPipe) id: string): Promise<void> {
    return this.vocabulary.remove(user, id);
  }

  /** Words due for spaced-repetition review, oldest first (max 20). */
  @ApiBearerAuth()
  @Get('review')
  due(@CurrentUser() user: AuthUser): Promise<SavedWord[]> {
    return this.vocabulary.due(user);
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Post('saved/:id/review')
  review(
    @CurrentUser() user: AuthUser,
    @Param('id', DocIdPipe) id: string,
    @Body() dto: ReviewDto,
  ): Promise<SavedWord> {
    return this.vocabulary.review(user, id, dto.correct);
  }
}

@Module({
  controllers: [VocabularyController],
  providers: [VocabularyService],
})
export class VocabularyModule {}
