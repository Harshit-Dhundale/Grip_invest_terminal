"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var AIService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
const common_1 = require("@nestjs/common");
let AIService = AIService_1 = class AIService {
    constructor() {
        this.logger = new common_1.Logger(AIService_1.name);
    }
    get enabled() {
        return !!process.env.OPENAI_API_KEY;
    }
    async suggestPasswordImprovements(score, feedback) {
        if (this.enabled) {
        }
        const recs = [...feedback];
        if (score < 3)
            recs.push('Use 12+ chars with symbols, numbers & mixed case.');
        return recs.slice(0, 4);
    }
    async productDescriptionFromFields(fields) {
        if (!this.enabled) {
            return `${fields.name} is a ${fields.risk}-risk ${fields.type.toUpperCase()} with ${fields.tenure}-month tenure targeting ~${fields.yield}% p.a. returns.`;
        }
        return `${fields.name} is a ${fields.risk}-risk ${fields.type.toUpperCase()} with ${fields.tenure}-month tenure targeting ~${fields.yield}% p.a. returns.`;
    }
    async recommendProductsByRisk(products, userRisk) {
        return products
            .map((p) => ({ ...p, rank: p.risk_level === userRisk ? 0 : 1 }))
            .sort((a, b) => a.rank - b.rank || Number(b.annual_yield) - Number(a.annual_yield));
    }
    async portfolioInsights(investments) {
        const byRisk = investments.reduce((acc, inv) => {
            acc[inv.product.risk_level] = (acc[inv.product.risk_level] || 0) + Number(inv.amount);
            return acc;
        }, {});
        return {
            totalInvested: investments.reduce((s, i) => s + Number(i.amount), 0),
            riskSplit: byRisk,
            note: 'Consider diversifying towards low/moderate risk if skewed.',
        };
    }
    async summarizeErrorsPerUser(logs) {
        const totalErrors = (logs !== null && logs !== void 0 ? logs : []).filter((x) => { var _a; return ((_a = x === null || x === void 0 ? void 0 : x.status_code) !== null && _a !== void 0 ? _a : 0) >= 400; }).length;
        const note = !logs || logs.length === 0
            ? 'no errors in the provided window'
            : totalErrors > 0
                ? `found ${totalErrors} error${totalErrors > 1 ? 's' : ''}`
                : 'no errors found';
        return {
            totalErrors,
            note,
        };
    }
};
exports.AIService = AIService;
exports.AIService = AIService = AIService_1 = __decorate([
    (0, common_1.Injectable)()
], AIService);
//# sourceMappingURL=ai.service.js.map