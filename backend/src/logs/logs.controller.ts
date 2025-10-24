// src/logs/logs.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { LogsService } from './logs.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';
@ApiTags('logs')
@Controller('logs')
@UseGuards(JwtAuthGuard)
export class LogsController {
  constructor(private svc: LogsService) {}
  @Get()
list(@Query('userId') userId?: string, @Query('email') email?: string, @Query('page') page?: string, @Query('pageSize') pageSize?: string) {
  return this.svc.findPaged({ userId, email, page: Number(page ?? 1), pageSize: Number(pageSize ?? 20) });
}

  @Get('summary') summary(@Query('userId') userId?: string, @Query('email') email?: string) { return this.svc.summarize({ userId, email }); }
}

