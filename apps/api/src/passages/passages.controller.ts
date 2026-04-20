import { Controller, Get, Post, Body, Param, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { CacheInterceptor, CacheKey, CacheTTL } from '@nestjs/cache-manager';
import { PassagesService } from './passages.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('passages')
export class PassagesController {
  constructor(private readonly passagesService: PassagesService) {}

  @UseInterceptors(CacheInterceptor)
  @Get()
  async getAll(@Query('levelId') levelId?: string) {
    return this.passagesService.findAll(levelId);
  }

  @UseInterceptors(CacheInterceptor)
  @Get(':id')
  async getOne(@Param('id') id: string) {
    return this.passagesService.findOne(id);
  }

  // Real world: @UseGuards(JwtAuthGuard, RolesGuard)
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() body: { title: string; content: string }) {
    return this.passagesService.create(body);
  }
}
