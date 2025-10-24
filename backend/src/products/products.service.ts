// src/products/products.service.ts
import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { ProductFilterDto } from './dto/pagination.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import * as crypto from 'crypto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService, private ai: AIService) {}

  // Centralized admin check using ADMIN_EMAILS (comma-separated)
  private isAdmin(email: string | undefined | null): boolean {
    const adminCsv = (process.env.ADMIN_EMAILS || '').toLowerCase();
    if (!email) return false;
    const set = new Set(
      adminCsv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    );
    return set.has(email.toLowerCase());
  }

  async list() {
    return this.prisma.investment_products.findMany({ orderBy: { created_at: 'desc' } });
  }

  async create(requestorEmail: string, dto: CreateProductDto) {
    if (!this.isAdmin(requestorEmail)) throw new ForbiddenException();

    const desc =
      dto.description ??
      (await this.ai.productDescriptionFromFields({
        name: dto.name,
        type: dto.investment_type,
        tenure: dto.tenure_months,
        yield: Number(dto.annual_yield),
        risk: dto.risk_level,
      }));

    return this.prisma.investment_products.create({
      data: { id: crypto.randomUUID(), ...dto, description: desc },
    });
  }

  async update(requestorEmail: string, id: string, dto: UpdateProductDto) {
    if (!this.isAdmin(requestorEmail)) throw new ForbiddenException();

    const existing = await this.prisma.investment_products.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('product not found');

    return this.prisma.investment_products.update({ where: { id }, data: dto });
  }

  async remove(requestorEmail: string, id: string) {
    if (!this.isAdmin(requestorEmail)) throw new ForbiddenException();

    await this.prisma.investment_products.delete({ where: { id } });
    return { ok: true };
  }

  async recommendForUser(userId: string) {
    const user = await this.prisma.users.findUnique({ where: { id: userId } });
    const products = await this.prisma.investment_products.findMany();
    return this.ai.recommendProductsByRisk(products, user?.risk_appetite || 'moderate');
  }

  async listPaged(q: ProductFilterDto) {
    const where: any = {};
    if (q.investment_type) where.investment_type = q.investment_type;
    if (q.risk_level) where.risk_level = q.risk_level;
    if (q.min_yield != null || q.max_yield != null) {
      where.annual_yield = {};
      if (q.min_yield != null) where.annual_yield.gte = q.min_yield;
      if (q.max_yield != null) where.annual_yield.lte = q.max_yield;
    }

    const page = q.page ?? 1;
    const pageSize = q.pageSize ?? 10;
    const orderBy = q.sortBy ? { [q.sortBy]: q.sortDir ?? 'desc' } : { created_at: 'desc' as const };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.investment_products.findMany({
        where,
        orderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.investment_products.count({ where }),
    ]);

    return { items, total, page, pageSize };
  }
}
