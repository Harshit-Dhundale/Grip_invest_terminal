"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const ai_service_1 = require("../ai/ai.service");
const crypto = __importStar(require("crypto"));
let ProductsService = class ProductsService {
    constructor(prisma, ai) {
        this.prisma = prisma;
        this.ai = ai;
    }
    isAdmin(email) {
        const adminCsv = (process.env.ADMIN_EMAILS || '').toLowerCase();
        if (!email)
            return false;
        const set = new Set(adminCsv
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean));
        return set.has(email.toLowerCase());
    }
    async list() {
        return this.prisma.investment_products.findMany({ orderBy: { created_at: 'desc' } });
    }
    async create(requestorEmail, dto) {
        var _a;
        if (!this.isAdmin(requestorEmail))
            throw new common_1.ForbiddenException();
        const desc = (_a = dto.description) !== null && _a !== void 0 ? _a : (await this.ai.productDescriptionFromFields({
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
    async update(requestorEmail, id, dto) {
        if (!this.isAdmin(requestorEmail))
            throw new common_1.ForbiddenException();
        const existing = await this.prisma.investment_products.findUnique({ where: { id } });
        if (!existing)
            throw new common_1.NotFoundException('product not found');
        return this.prisma.investment_products.update({ where: { id }, data: dto });
    }
    async remove(requestorEmail, id) {
        if (!this.isAdmin(requestorEmail))
            throw new common_1.ForbiddenException();
        await this.prisma.investment_products.delete({ where: { id } });
        return { ok: true };
    }
    async recommendForUser(userId) {
        const user = await this.prisma.users.findUnique({ where: { id: userId } });
        const products = await this.prisma.investment_products.findMany();
        return this.ai.recommendProductsByRisk(products, (user === null || user === void 0 ? void 0 : user.risk_appetite) || 'moderate');
    }
    async listPaged(q) {
        var _a, _b, _c;
        const where = {};
        if (q.investment_type)
            where.investment_type = q.investment_type;
        if (q.risk_level)
            where.risk_level = q.risk_level;
        if (q.min_yield != null || q.max_yield != null) {
            where.annual_yield = {};
            if (q.min_yield != null)
                where.annual_yield.gte = q.min_yield;
            if (q.max_yield != null)
                where.annual_yield.lte = q.max_yield;
        }
        const page = (_a = q.page) !== null && _a !== void 0 ? _a : 1;
        const pageSize = (_b = q.pageSize) !== null && _b !== void 0 ? _b : 10;
        const orderBy = q.sortBy ? { [q.sortBy]: (_c = q.sortDir) !== null && _c !== void 0 ? _c : 'desc' } : { created_at: 'desc' };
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
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, ai_service_1.AIService])
], ProductsService);
//# sourceMappingURL=products.service.js.map