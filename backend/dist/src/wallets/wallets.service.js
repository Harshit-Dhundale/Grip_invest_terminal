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
exports.WalletsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const crypto = __importStar(require("crypto"));
let WalletsService = class WalletsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async get(userId) {
        return this.prisma.wallets.findUnique({ where: { user_id: userId } });
    }
    async topup(userId, amount) {
        if (!(amount > 0))
            throw new common_1.BadRequestException('Amount must be positive');
        return this.prisma.wallets.update({
            where: { user_id: userId },
            data: { balance: { increment: new client_1.Prisma.Decimal(amount) } },
        });
    }
    async topupIdempotent(userId, amount, key) {
        const existing = await this.prisma.idempotency_keys.findUnique({ where: { key } });
        if (existing === null || existing === void 0 ? void 0 : existing.response)
            return existing.response;
        if (!(amount > 0))
            throw new common_1.BadRequestException('Amount must be positive');
        try {
            const result = await this.prisma.$transaction(async (tx) => {
                const wallet = await tx.wallets.update({
                    where: { user_id: userId },
                    data: { balance: { increment: new client_1.Prisma.Decimal(amount) } },
                });
                const response = { ok: true, balance: wallet.balance.toString() };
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
            return result;
        }
        catch (err) {
            if ((err === null || err === void 0 ? void 0 : err.code) === 'P2002') {
                const again = await this.prisma.idempotency_keys.findUnique({ where: { key } });
                if (again === null || again === void 0 ? void 0 : again.response)
                    return again.response;
            }
            throw err;
        }
    }
};
exports.WalletsService = WalletsService;
exports.WalletsService = WalletsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], WalletsService);
//# sourceMappingURL=wallets.service.js.map