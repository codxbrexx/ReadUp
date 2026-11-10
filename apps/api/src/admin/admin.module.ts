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
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type {
  AdminPassage,
  AdminPassageListItem,
  AdminStats,
  DictionaryWord,
  TextAnalysis,
} from '@readup/types';
import { AdminOnly } from '../common/decorators/auth.decorators';
import { DocIdPipe } from '../common/pipes/doc-id.pipe';
import { AdminListQueryDto, AdminPassageDto, AnalyzeDto, DictionaryWordDto } from './admin.dto';
import { AdminService } from './admin.service';

@ApiTags('admin')
@ApiBearerAuth()
@AdminOnly()
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('stats')
  stats(): Promise<AdminStats> {
    return this.admin.stats();
  }

  /** Difficulty analysis for text that has not been saved yet. */
  @HttpCode(HttpStatus.OK)
  @Post('analyze')
  analyze(@Body() dto: AnalyzeDto): TextAnalysis {
    return this.admin.analyze(dto.content);
  }

  /** All passages including drafts, most recently edited first. */
  @Get('passages')
  listPassages(@Query() query: AdminListQueryDto): Promise<AdminPassageListItem[]> {
    return this.admin.listPassages(query.search);
  }

  @Get('passages/:id')
  getPassage(@Param('id', DocIdPipe) id: string): Promise<AdminPassage> {
    return this.admin.getPassage(id);
  }

  @Post('passages')
  createPassage(@Body() dto: AdminPassageDto): Promise<AdminPassage> {
    return this.admin.createPassage(dto);
  }

  /** Replaces the passage and its whole question set atomically. */
  @Put('passages/:id')
  updatePassage(@Param('id', DocIdPipe) id: string, @Body() dto: AdminPassageDto): Promise<AdminPassage> {
    return this.admin.updatePassage(id, dto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('passages/:id')
  deletePassage(@Param('id', DocIdPipe) id: string): Promise<void> {
    return this.admin.deletePassage(id);
  }

  @Get('vocabulary')
  listWords(@Query() query: AdminListQueryDto): Promise<DictionaryWord[]> {
    return this.admin.listWords(query.search);
  }

  @Post('vocabulary')
  createWord(@Body() dto: DictionaryWordDto): Promise<DictionaryWord> {
    return this.admin.createWord(dto);
  }

  @Put('vocabulary/:word')
  updateWord(
    @Param('word', DocIdPipe) word: string,
    @Body() dto: DictionaryWordDto,
  ): Promise<DictionaryWord> {
    return this.admin.updateWord(word, dto);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete('vocabulary/:word')
  deleteWord(@Param('word', DocIdPipe) word: string): Promise<void> {
    return this.admin.deleteWord(word);
  }
}

@Module({
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
