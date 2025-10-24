// src/wallets/wallets.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

export type TopupResponse = { ok: boolean; balance: string };

@Injectable()
export class WalletsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(userId: string) {
    return this.prisma.wallets.findUnique({ where: { user_id: userId } });
  }

  async topup(userId: string, amount: number) {
    if (!(amount > 0)) throw new BadRequestException('Amount must be positive');

    return this.prisma.wallets.update({
      where: { user_id: userId },
      data: { balance: { increment: new Prisma.Decimal(amount) } },
    });
  }

  async topupIdempotent(userId: string, amount: number, key: string): Promise<TopupResponse> {
    // Early exit for reused key (idempotent replay)
    const existing = await this.prisma.idempotency_keys.findUnique({ where: { key } });
    if (existing?.response) return existing.response as TopupResponse;

    // Early exit for invalid amount
    if (!(amount > 0)) throw new BadRequestException('Amount must be positive');

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const wallet = await tx.wallets.update({
          where: { user_id: userId },
          data: { balance: { increment: new Prisma.Decimal(amount) } },
        });

        const response: TopupResponse = { ok: true, balance: wallet.balance.toString() };

        await tx.idempotency_keys.create({
          data: {
            id: crypto.randomUUID(),
            key,
            user_id: userId,
            endpoint: '/api/wallet/topup',
            http_method: 'POST',
            status_code: 200,
            response,
          },
        });

        return response;
      });

      return result as TopupResponse;
    } catch (err: any) {
      // Resilient recovery on unique key race
      if (err?.code === 'P2002') {
        const again = await this.prisma.idempotency_keys.findUnique({ where: { key } });
        if (again?.response) return again.response as TopupResponse;
      }
      throw err;
    }
  }
}
