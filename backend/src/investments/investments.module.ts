// src/investments/investments.module.ts
import { Module } from '@nestjs/common';
import { InvestmentsService } from './investments.service';
import { InvestmentsController } from './investments.controller';
import { AIModule } from '../ai/ai.module';
@Module({ imports: [AIModule], providers: [InvestmentsService], controllers: [InvestmentsController] })
export class InvestmentsModule {}
