import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user.decorator';
import { UsersService } from './users.service';
import { IsEnum } from 'class-validator';

class RiskDto {
  @IsEnum(['low','moderate','high'] as any)
  risk_appetite!: 'low'|'moderate'|'high';
}
import { ApiTags } from '@nestjs/swagger';
@ApiTags('profile')
@Controller('profile')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  me(@CurrentUser() user: any) {
    return this.users.me(user.sub);
  }

  @Patch('risk')
  updateRisk(@CurrentUser() user: any, @Body() body: RiskDto) {
    return this.users.updateRisk(user.sub, body.risk_appetite);
  }
}
