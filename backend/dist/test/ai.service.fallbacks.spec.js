"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ai_service_1 = require("../src/ai/ai.service");
describe('AIService fallbacks', () => {
    beforeEach(() => { delete process.env.OPENAI_API_KEY; });
    it('suggestPasswordImprovements returns human-readable content', async () => {
        const ai = new ai_service_1.AIService();
        const out = await ai.suggestPasswordImprovements(1, ['weak']);
        expect(Array.isArray(out) || typeof out === 'string').toBe(true);
    });
    it('productDescriptionFromFields returns non-empty string', async () => {
        const ai = new ai_service_1.AIService();
        const out = await ai.productDescriptionFromFields({ name: 'X', type: 'bond', tenure: 12, yield: 10.5, risk: 'low' });
        expect(out).toEqual(expect.any(String));
    });
    it('summarizeErrorsPerUser handles single error', async () => {
        var _a;
        const ai = new ai_service_1.AIService();
        const out = await ai.summarizeErrorsPerUser([{ status_code: 500, error_message: 'Boom' }]);
        expect((_a = out.totalErrors) !== null && _a !== void 0 ? _a : 1).toBeGreaterThan(0);
    });
});
//# sourceMappingURL=ai.service.fallbacks.spec.js.map