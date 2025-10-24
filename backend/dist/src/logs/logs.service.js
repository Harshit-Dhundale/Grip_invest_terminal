"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const ai_service_1 = require("../ai/ai.service");
let LogsService = class LogsService {
    constructor(prisma, ai) {
        this.prisma = prisma;
        this.ai = ai;
    }
    find({ userId, email }) {
        return this.prisma.transaction_logs.findMany({
            where: { user_id: userId !== null && userId !== void 0 ? userId : undefined, email: email !== null && email !== void 0 ? email : undefined },
            orderBy: { created_at: 'desc' }, take: 200,
        });
    }
    async summarize({ userId, email }) {
        const logs = await this.find({ userId, email });
        return this.ai.summarizeErrorsPerUser(logs);
    }
    findPaged({ userId, email, page = 1, pageSize = 20 }) {
        const where = { user_id: userId !== null && userId !== void 0 ? userId : undefined, email: email !== null && email !== void 0 ? email : undefined };
        return this.prisma.$transaction([
            this.prisma.transaction_logs.findMany({ where, orderBy: { created_at: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
            this.prisma.transaction_logs.count({ where }),
        ]).then(([items, total]) => ({ items, total, page, pageSize }));
    }
};
exports.LogsService = LogsService;
exports.LogsService = LogsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, ai_service_1.AIService])
], LogsService);
//# sourceMappingURL=logs.service.js.map