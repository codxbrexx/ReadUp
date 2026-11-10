import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { UserProfile } from '@readup/types';
import { type AuthUser, CurrentUser } from '../common/decorators/auth.decorators';
import { UpdateProfileDto } from './update-profile.dto';
import { UsersService } from './users.service';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  /** Returns the signed-in user's profile, creating it on first call. */
  @Get('me')
  me(@CurrentUser() user: AuthUser): Promise<UserProfile> {
    return this.users.getOrCreate(user);
  }

  /** Updates preferences and completes onboarding. */
  @Patch('me')
  update(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto): Promise<UserProfile> {
    return this.users.update(user, dto);
  }
}
