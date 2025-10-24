"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ai_service_1 = require("../src/ai/ai.service");
describe('AIService', () => {
    const ai = new ai_service_1.AIService();
    it('recommends by risk then yield', async () => {
        const ranked = await ai.recommendProductsByRisk([
            { name: 'X', annual_yield: 7, risk_level: 'moderate' },
            { name: 'Y', annual_yield: 9, risk_level: 'low' },
            { name: 'Z', annual_yield: 8, risk_level: 'moderate' },
        ], 'moderate');
        expect(ranked[0].name).toBe('Z');
    });
});
//# sourceMappingURL=ai.service.spec.js.map