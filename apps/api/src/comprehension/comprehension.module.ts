import { Module } from '@nestjs/common';
import { ComprehensionController } from './comprehension.controller';
import { ComprehensionService } from './comprehension.service';

@Module({
  controllers: [ComprehensionController],
  providers: [ComprehensionService],
})
export class ComprehensionModule {}
