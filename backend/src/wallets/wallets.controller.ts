// src/wallets/wallets.controller.ts
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user.decorator';
import { WalletsService } from './wallets.service';
import { IdempotencyKey } from '../common/decorators/idempotency-key.decorator';
import { TopupDto } from '../products/dto/topup.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('wallet')
@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletsController {
  constructor(private svc: WalletsService) {}

  @Get()
  me(@CurrentUser() user: any) {
    return this.svc.get(user.sub);
  }

@Post('topup')
topup(@CurrentUser() user: any, @Body() body: TopupDto, @IdempotencyKey() key: string) {
  return this.svc.topupIdempotent(user.sub, body.amount, key);
}

}
