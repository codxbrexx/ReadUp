import { Controller, Get, UseInterceptors } from '@nestjs/common';
import { CacheInterceptor } from '@nestjs/cache-manager';
import { LevelsService } from './levels.service';

@Controller('levels')
@UseInterceptors(CacheInterceptor)
export class LevelsController {
  constructor(private levelsService: LevelsService) {}

  @Get()
  async getLevels() {
    return this.levelsService.findAll();
  }
}
