import { Controller, Get, Post, Body, UseGuards, Request, Param } from '@nestjs/common';
import { PracticeService } from './practice.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('practice')
export class PracticeController {
  constructor(private readonly practiceService: PracticeService) {}

  @Post('start')
  async startSession(@Request() req: any, @Body('passageId') passageId: string) {
    return this.practiceService.startSession(req.user.userId, passageId);
  }

  @Post('end/:sessionId')
  async endSession(
    @Request() req: any,
    @Param('sessionId') sessionId: string,
    @Body('endTime') endTime?: string
  ) {
    return this.practiceService.endSession(sessionId, req.user.userId, endTime);
  }

  @Get('sessions')
  async getSessions(@Request() req: any) {
    return this.practiceService.getUserSessions(req.user.userId);
  }
}
