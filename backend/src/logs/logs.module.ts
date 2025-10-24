// src/logs/logs.module.ts
import { Module } from '@nestjs/common';
import { LogsController } from './logs.controller';
import { LogsService } from './logs.service';
import { AIModule } from '../ai/ai.module';
@Module({ imports: [AIModule], controllers: [LogsController], providers: [LogsService] })
export class LogsModule {}
