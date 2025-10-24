"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
describe('JWT configuration', () => {
    it('issues tokens with short TTL and iss/aud', () => {
        const token = jsonwebtoken_1.default.sign({ sub: 'u1' }, 's3cr3t', {
            expiresIn: '60m',
            issuer: 'gripinvest',
            audience: 'gripinvest-clients',
        });
        const decoded = jsonwebtoken_1.default.decode(token);
        expect(decoded.iss).toBe('gripinvest');
        expect(decoded.aud).toBe('gripinvest-clients');
        expect(decoded.exp - decoded.iat).toBeGreaterThanOrEqual(3500);
        expect(decoded.exp - decoded.iat).toBeLessThanOrEqual(3700);
    });
});
//# sourceMappingURL=jwt.config.spec.js.map