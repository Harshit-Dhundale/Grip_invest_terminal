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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvestmentsController = void 0;
const common_1 = require("@nestjs/common");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const user_decorator_1 = require("../common/decorators/user.decorator");
const investments_service_1 = require("./investments.service");
const ai_service_1 = require("../ai/ai.service");
const idempotency_key_decorator_1 = require("../common/decorators/idempotency-key.decorator");
const invest_dto_1 = require("../products/dto/invest.dto");
const swagger_1 = require("@nestjs/swagger");
let InvestmentsController = class InvestmentsController {
    constructor(svc, ai) {
        this.svc = svc;
        this.ai = ai;
    }
    invest(user, body, key) {
        return this.svc.investIdempotent(user.sub, { product_id: body.product_id, amount: body.amount }, key);
    }
    async portfolio(user) {
        const data = await this.svc.portfolio(user.sub);
        const insights = await this.ai.portfolioInsights(data.items);
        return { ...data, insights };
    }
};
exports.InvestmentsController = InvestmentsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, idempotency_key_decorator_1.IdempotencyKey)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, invest_dto_1.InvestDto, String]),
    __metadata("design:returntype", void 0)
], InvestmentsController.prototype, "invest", null);
__decorate([
    (0, common_1.Get)('portfolio'),
    __param(0, (0, user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], InvestmentsController.prototype, "portfolio", null);
exports.InvestmentsController = InvestmentsController = __decorate([
    (0, swagger_1.ApiTags)('investments'),
    (0, common_1.Controller)('investments'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [investments_service_1.InvestmentsService, ai_service_1.AIService])
], InvestmentsController);
//# sourceMappingURL=investments.controller.js.map