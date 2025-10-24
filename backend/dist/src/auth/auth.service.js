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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jwt = __importStar(require("jsonwebtoken"));
const ai_service_1 = require("../ai/ai.service");
const zxcvbn_1 = __importDefault(require("zxcvbn"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const crypto = __importStar(require("crypto"));
let AuthService = class AuthService {
    constructor(prisma, ai) {
        this.prisma = prisma;
        this.ai = ai;
    }
    buildRoles(email) {
        const allow = (process.env.ADMIN_EMAILS || '')
            .split(',')
            .map((s) => s.trim().toLowerCase())
            .filter(Boolean);
        return allow.includes(email.toLowerCase()) ? ['admin'] : ['user'];
    }
    sign(payload) {
        const secret = process.env.JWT_SECRET || 'devsecret';
        const issuer = process.env.JWT_ISSUER || 'gripinvest';
        const audience = process.env.JWT_AUDIENCE || 'gripinvest-clients';
        return jwt.sign(payload, secret, { expiresIn: '60m', issuer, audience });
    }
    async signup(dto) {
        var _a, _b;
        const exists = await this.prisma.users.findUnique({ where: { email: dto.email } });
        if (exists)
            throw new common_1.BadRequestException('Email already registered');
        const strength = (0, zxcvbn_1.default)(dto.password);
        const advice = await this.ai.suggestPasswordImprovements(strength.score, strength.feedback.suggestions || []);
        const password_hash = await bcryptjs_1.default.hash(dto.password, 10);
        const user = await this.prisma.users.create({
            data: {
                id: crypto.randomUUID(),
                first_name: dto.first_name,
                last_name: (_a = dto.last_name) !== null && _a !== void 0 ? _a : null,
                email: dto.email,
                password_hash,
                risk_appetite: (_b = dto.risk_appetite) !== null && _b !== void 0 ? _b : 'moderate',
            },
        });
        await this.prisma.wallets.create({
            data: { id: crypto.randomUUID(), user_id: user.id, balance: 0 },
        });
        const roles = this.buildRoles(user.email);
        const token = this.sign({ sub: user.id, email: user.email, roles });
        return {
            token,
            user: { id: user.id, email: user.email, first_name: user.first_name, roles },
            passwordAdvice: advice,
        };
    }
    async login(dto) {
        const user = await this.prisma.users.findUnique({ where: { email: dto.email } });
        const ok = user && (await bcryptjs_1.default.compare(dto.password, user.password_hash));
        if (!ok)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const roles = this.buildRoles(user.email);
        const token = this.sign({ sub: user.id, email: user.email, roles });
        return { token, user: { id: user.id, email: user.email, first_name: user.first_name, roles } };
    }
    async requestPasswordReset(email) {
        var _a, _b, _c, _d, _e;
        const user = await this.prisma.users.findUnique({ where: { email } });
        if (!user)
            return { ok: true };
        const windowMinutes = Number(process.env.OTP_WINDOW_MINUTES || 10);
        const maxPerWindow = Number(process.env.OTP_MAX_PER_WINDOW || 5);
        const since = new Date(Date.now() - windowMinutes * 60 * 1000);
        const tokensWhere = { user_id: user.id, created_at: { gte: since } };
        const count = typeof ((_a = this.prisma.password_reset_tokens) === null || _a === void 0 ? void 0 : _a.count) === 'function'
            ? await this.prisma.password_reset_tokens.count({ where: tokensWhere })
            : (_e = (_d = (await ((_c = (_b = this.prisma.password_reset_tokens).findMany) === null || _c === void 0 ? void 0 : _c.call(_b, { where: tokensWhere })))) === null || _d === void 0 ? void 0 : _d.length) !== null && _e !== void 0 ? _e : 0;
        if (count >= maxPerWindow)
            return { ok: true };
        await this.prisma.password_reset_tokens.updateMany({
            where: { user_id: user.id, used_at: null, expires_at: { gt: new Date() } },
            data: { used_at: new Date() },
        });
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otp_hash = await bcryptjs_1.default.hash(otp, 10);
        const expires = new Date(Date.now() + windowMinutes * 60 * 1000);
        await this.prisma.password_reset_tokens.create({
            data: {
                id: crypto.randomUUID(),
                user_id: user.id,
                otp_hash,
                expires_at: expires,
                attempt_count: 0,
            },
        });
        if (process.env.SMTP_HOST) {
            const isSecure = Number(process.env.SMTP_PORT || 587) === 465;
            const nm = nodemailer_1.default || {};
            if (!nm.default)
                nm.default = nm;
            const transporter = nm.default.createTransport({
                host: process.env.SMTP_HOST,
                port: Number(process.env.SMTP_PORT || 587),
                secure: isSecure,
                auth: process.env.SMTP_USER
                    ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
                    : undefined,
                requireTLS: !isSecure,
            });
            await transporter.sendMail({
                from: process.env.SMTP_FROM || 'no-reply@gripinvest.in',
                to: email,
                subject: 'Your GripInvest OTP',
                text: `Use this OTP to reset your password: ${otp} (valid ${windowMinutes} minutes)`,
            });
        }
        else {
            console.log(`[DEV OTP for ${email}]:`, otp);
        }
        return { ok: true };
    }
    async resetPassword(email, otp, newPassword) {
        const user = await this.prisma.users.findUnique({ where: { email } });
        if (!user)
            throw new common_1.BadRequestException('Invalid request');
        const maxAttempts = Number(process.env.OTP_MAX_ATTEMPTS || 5);
        const token = await this.prisma.password_reset_tokens.findFirst({
            where: { user_id: user.id, used_at: null, expires_at: { gt: new Date() } },
            orderBy: { expires_at: 'desc' },
        });
        if (!token)
            throw new common_1.BadRequestException('OTP expired/invalid');
        if (token.attempt_count >= maxAttempts) {
            await this.prisma.password_reset_tokens.update({
                where: { id: token.id },
                data: { used_at: new Date() },
            });
            throw new common_1.BadRequestException('OTP attempts exceeded');
        }
        const ok = await bcryptjs_1.default.compare(otp, token.otp_hash);
        if (!ok) {
            await this.prisma.password_reset_tokens.update({
                where: { id: token.id },
                data: { attempt_count: { increment: 1 } },
            });
            throw new common_1.BadRequestException('OTP invalid');
        }
        const password_hash = await bcryptjs_1.default.hash(newPassword, 10);
        await this.prisma.$transaction([
            this.prisma.users.update({ where: { id: user.id }, data: { password_hash } }),
            this.prisma.password_reset_tokens.update({
                where: { id: token.id },
                data: { used_at: new Date() },
            }),
        ]);
        return { ok: true };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, ai_service_1.AIService])
], AuthService);
//# sourceMappingURL=auth.service.js.map