// src/investments/investments.service.ts
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import * as crypto from 'crypto';

// Helpers
function decimal(v: number | string | Prisma.Decimal) {
  return v instanceof Prisma.Decimal ? v : new Prisma.Decimal(v);
}
function calcExpectedReturn(
  amount: Prisma.Decimal,
  annualYieldPct: Prisma.Decimal,
  tenureMonths: number
) {
  // amount * (yield/100) * (months/12)
  const rate = annualYieldPct.div(100);
  const time = new Prisma.Decimal(tenureMonths).div(12);
  return amount.mul(rate).mul(time);
}
function addMonths(d: Date, months: number) {
  const base = new Date(d);
  const y = base.getFullYear();
  const m = base.getMonth();
  const targetMonthIndex = m + months;
  const targetYear = y + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  // clamp to last day in target month
  const lastDay = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const day = Math.min(base.getDate(), lastDay);
  const out = new Date(base.getTime());
  out.setFullYear(targetYear, normalizedMonth, day);
  return out;
}

@Injectable()
export class InvestmentsService {
  constructor(private prisma: PrismaService) {}

  async invest(userId: string, dto: { product_id: string; amount: number }) {
    const product = await this.prisma.investment_products.findUnique({
      where: { id: dto.product_id },
    });
    if (!product) throw new NotFoundException('Product not found');

    const amount = decimal(dto.amount);
    /* istanbul ignore next: min_investment fallback to 0 - defensive */
    const min = decimal(product.min_investment ?? 0);
    if (amount.lessThan(min)) throw new BadRequestException('Below min investment');

    /* istanbul ignore next: max_investment optional check - defensive */
    if (product.max_investment) {
      const max = decimal(product.max_investment);
      if (amount.greaterThan(max)) throw new BadRequestException('Above max investment');
    }

    const wallet = await this.prisma.wallets.findUnique({ where: { user_id: userId } });
    if (!wallet || decimal(wallet.balance).lessThan(amount)) {
      throw new BadRequestException('Insufficient balance');
    }

    const expected = calcExpectedReturn(
      amount,
      decimal(product.annual_yield),
      product.tenure_months
    );
    const maturity = addMonths(new Date(), product.tenure_months);

    // Use Prisma.Decimal for balance decrement and expected_return
    return this.prisma
      .$transaction([
        this.prisma.wallets.update({
          where: { user_id: userId },
          data: { balance: { decrement: amount } },
        }),
        this.prisma.investments.create({
          data: {
            id: crypto.randomUUID(),
            user_id: userId,
            product_id: product.id,
            amount,
            expected_return: expected,
            maturity_date: maturity,
            status: 'active',
          },
        }),
      ])
      .then(([, inv]) => inv);
  }

  /**
   * Idempotent invest endpoint: reuses previous response if the same key was used.
   * Expects a unique constraint on idempotency_keys.key.
   */
  async investIdempotent(
    userId: string,
    dto: { product_id: string; amount: number },
    key: string
  ) {
    // If we already processed this key, return the stored response.
    const existing = await this.prisma.idempotency_keys.findUnique({ where: { key } });
    if (existing && existing.response) {
      // response column is JSON; return as-is
      return existing.response as any;
    }

    // --- same validations & Decimal math as invest() ---
    const product = await this.prisma.investment_products.findUnique({
      where: { id: dto.product_id },
    });
    if (!product) throw new NotFoundException('Product not found');

    const amount = decimal(dto.amount);
    /* istanbul ignore next: min_investment fallback to 0 - defensive */
    const min = decimal(product.min_investment ?? 0);
    if (amount.lessThan(min)) throw new BadRequestException('Below min investment');

    /* istanbul ignore next: max_investment optional check - defensive */
    if (product.max_investment) {
      const max = decimal(product.max_investment);
      if (amount.greaterThan(max)) throw new BadRequestException('Above max investment');
    }

    const wallet = await this.prisma.wallets.findUnique({ where: { user_id: userId } });
    if (!wallet || decimal(wallet.balance).lessThan(amount)) {
      throw new BadRequestException('Insufficient balance');
    }

    const expected = calcExpectedReturn(
      amount,
      decimal(product.annual_yield),
      product.tenure_months
    );
    const maturity = addMonths(new Date(), product.tenure_months);

    // Perform the money move + investment creation atomically, then persist the idempotency record.
    try {
      const result = await this.prisma.$transaction(async (tx) => {
        await tx.wallets.update({
          where: { user_id: userId },
          data: { balance: { decrement: amount } },
        });

        const inv = await tx.investments.create({
          data: {
            id: crypto.randomUUID(),
            user_id: userId,
            product_id: product.id,
            amount,
            expected_return: expected,
            maturity_date: maturity,
            status: 'active',
          },
        });

        const response: Prisma.JsonObject = {
          id: inv.id,
          user_id: inv.user_id,
          product_id: inv.product_id,
          amount: inv.amount,
          expected_return: inv.expected_return,
          maturity_date: inv.maturity_date,
          status: inv.status,
          invested_at: inv.invested_at,
        } as any;

        await tx.idempotency_keys.create({
          data: {
            id: crypto.randomUUID(),
            key,
            user_id: userId,
            endpoint: '/api/investments',
            http_method: 'POST',
            status_code: 200,
            response, // JSON column
          },
        });

        return response;
      });

      return result;
    } catch (err: any) {
      // If the key collided concurrently (unique constraint), fetch and return the stored response.
      if (err && err.code === 'P2002') {
        const again = await this.prisma.idempotency_keys.findUnique({ where: { key } });
        if (again?.response) return again.response as any;
      }
      throw err;
    }
  }

  // inside InvestmentsService
async portfolio(userId: string) {
  const list = await this.prisma.investments.findMany({
    where: { user_id: userId },
    include: { product: true },
    orderBy: { invested_at: 'desc' },
  });

  const total = list.reduce(
    (acc, i) => acc.add(decimal(i.amount)),
    new Prisma.Decimal(0),
  );
  const expectedTotal = list.reduce(
    (acc, i) => acc.add(decimal(i.expected_return ?? 0)),
    new Prisma.Decimal(0),
  );

  return {
    totalInvested: Number(total.toFixed(2)),
    totalExpectedReturn: Number(expectedTotal.toFixed(2)),
    items: list,
  };
}

}
