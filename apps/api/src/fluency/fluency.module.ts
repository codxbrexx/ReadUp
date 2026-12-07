import { Module } from '@nestjs/common';
import { FluencyController } from './fluency.controller';
import { FluencyService } from './fluency.service';

@Module({
  controllers: [FluencyController],
  providers: [FluencyService],
})
export class FluencyModule {}
