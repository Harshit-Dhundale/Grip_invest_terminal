// src/logs/logs.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';

@Injectable()
export class LogsService {
  constructor(private prisma: PrismaService, private ai: AIService) {}

  find({ userId, email }: { userId?: string; email?: string }) {
    return this.prisma.transaction_logs.findMany({
      where: { user_id: userId ?? undefined, email: email ?? undefined },
      orderBy: { created_at: 'desc' }, take: 200,
    });
  }
  async summarize({ userId, email }: { userId?: string; email?: string }) {
    const logs = await this.find({ userId, email });
    return this.ai.summarizeErrorsPerUser(logs);
  }
findPaged({ userId, email, page = 1, pageSize = 20 }: { userId?: string; email?: string; page?: number; pageSize?: number }) {
  const where = { user_id: userId ?? undefined, email: email ?? undefined } as any;
  return this.prisma.$transaction([
    this.prisma.transaction_logs.findMany({ where, orderBy: { created_at: 'desc' }, skip: (page-1)*pageSize, take: pageSize }),
    this.prisma.transaction_logs.count({ where }),
  ]).then(([items, total]) => ({ items, total, page, pageSize }));
}


}
