// src/investments/investments.controller.ts
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user.decorator';
import { InvestmentsService } from './investments.service';
import { AIService } from '../ai/ai.service';
import { IdempotencyKey } from '../common/decorators/idempotency-key.decorator';
import { InvestDto } from '../products/dto/invest.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('investments')
@Controller('investments')
@UseGuards(JwtAuthGuard)
export class InvestmentsController {
  constructor(private svc: InvestmentsService, private ai: AIService) {}

@Post()
invest(@CurrentUser() user: any, @Body() body: InvestDto, @IdempotencyKey() key: string) {
  return this.svc.investIdempotent(user.sub, { product_id: body.product_id, amount: body.amount }, key);
}


  @Get('portfolio')
  async portfolio(@CurrentUser() user: any) {
    const data = await this.svc.portfolio(user.sub);
    const insights = await this.ai.portfolioInsights(data.items);
    return { ...data, insights };
  }
}
