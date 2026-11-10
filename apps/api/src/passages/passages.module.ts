import { Module } from '@nestjs/common';
import { LevelsController } from '../levels/levels.controller';
import { PassagesController } from './passages.controller';
import { PassagesService } from './passages.service';

@Module({
  controllers: [LevelsController, PassagesController],
  providers: [PassagesService],
})
export class PassagesModule {}
