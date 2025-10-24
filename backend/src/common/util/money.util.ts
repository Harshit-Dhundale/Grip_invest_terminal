// src/common/util/money.util.ts
/**
 * Money utilities using Prisma.Decimal to avoid IEEE-754 float issues.
 * All arithmetic returns Prisma.Decimal; formatters expose string/number.
 */
import { Prisma } from '@prisma/client';

type DecLike = number | string | Prisma.Decimal;

export function toDecimal(v: DecLike): Prisma.Decimal {
  return v instanceof Prisma.Decimal ? v : new Prisma.Decimal(v);
}

export function add(a: DecLike, b: DecLike): Prisma.Decimal {
  return toDecimal(a).add(toDecimal(b));
}
export function sub(a: DecLike, b: DecLike): Prisma.Decimal {
  return toDecimal(a).sub(toDecimal(b));
}
export function mul(a: DecLike, b: DecLike): Prisma.Decimal {
  return toDecimal(a).mul(toDecimal(b));
}
export function div(a: DecLike, b: DecLike): Prisma.Decimal {
  return toDecimal(a).div(toDecimal(b));
}

/** Compare: returns -1, 0, 1 */
export function cmp(a: DecLike, b: DecLike): number {
  const x = toDecimal(a);
  const y = toDecimal(b);
  if (x.lessThan(y)) return -1;
  if (x.greaterThan(y)) return 1;
  return 0;
}

/** Round to 2 dp (banking-friendly fixed scale). */
export function round2(a: DecLike): Prisma.Decimal {
  return toDecimal(a).toDecimalPlaces(2);
}

/** Convert Decimal → number (safe for display; not for further math). */
export function asNumber(a: DecLike): number {
  return Number(toDecimal(a).toString());
}

/** Format as INR (symbol) using Intl.NumberFormat. */
export function formatINR(a: DecLike): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
    .format(asNumber(a));
}

/** Format plain number with Indian digit grouping, no currency symbol. */
export function formatIndian(a: DecLike): string {
  return new Intl.NumberFormat('en-IN').format(asNumber(a));
}
