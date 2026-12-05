import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { BookProgress } from '@readup/types';
import { type AuthUser, CurrentUser } from '../common/decorators/auth.decorators';
import { DocIdPipe } from '../common/pipes/doc-id.pipe';
import { SaveBookProgressDto } from './books.dto';
import { BooksService } from './books.service';

@ApiTags('books')
@ApiBearerAuth()
@Controller('books')
export class BooksController {
  constructor(private readonly books: BooksService) {}

  @Get('progress')
  @ApiOperation({ summary: 'List long-form chapter reading progress for the learner' })
  list(@CurrentUser() user: AuthUser): Promise<BookProgress[]> {
    return this.books.listProgress(user);
  }

  @Put('progress/:bookId')
  @ApiOperation({
    summary: 'Checkpoint active chapter/anchor while keeping furthest confirmed completion separate',
  })
  save(
    @CurrentUser() user: AuthUser,
    @Param('bookId', DocIdPipe) bookId: string,
    @Body() dto: SaveBookProgressDto,
  ): Promise<BookProgress> {
    return this.books.saveProgress(user, bookId, dto);
  }
}
