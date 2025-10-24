"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ai_service_1 = require("../src/ai/ai.service");
describe('AIService – fallback behaviors without OpenAI key', () => {
    const ai = new ai_service_1.AIService();
    it('suggestPasswordImprovements returns human-readable advice (string or string[])', async () => {
        const out = await ai.suggestPasswordImprovements(1, ['add symbols', 'longer', 'no names']);
        if (Array.isArray(out)) {
            expect(out.length).toBeGreaterThan(0);
            expect(typeof out[0]).toBe('string');
            const joined = out.join(' ').toLowerCase();
            expect(joined).toMatch(/symbol|longer|length|number|case/);
        }
        else {
            expect(typeof out).toBe('string');
            const s = out.toLowerCase();
            expect(s.length).toBeGreaterThan(8);
            expect(s).toMatch(/symbol|number|case|length|chars/);
        }
    });
    it('productDescriptionFromFields returns a synthesized description string', async () => {
        const desc = await ai.productDescriptionFromFields({
            name: 'Bond X', type: 'bond', tenure: 12, yield: 9.5, risk: 'moderate',
        });
        expect(typeof desc).toBe('string');
        expect(desc.toLowerCase()).toContain('bond x');
    });
    it('portfolioInsights returns an insight string OR a structured object', async () => {
        const items = [
            { amount: '1000', expected_return: '100', product: { risk_level: 'low' } },
            { amount: '2000', expected_return: '200', product: { risk_level: 'high' } },
            { amount: '3000', expected_return: '300', product: { risk_level: 'moderate' } },
        ];
        const insights = await ai.portfolioInsights(items);
        if (typeof insights === 'string') {
            expect(insights.toLowerCase()).toMatch(/risk|split|divers/i);
        }
        else {
            expect(insights).toHaveProperty('totalInvested');
            expect(insights).toHaveProperty('riskSplit');
            expect(insights).toHaveProperty('note');
            expect(typeof insights.note).toBe('string');
        }
    });
    it('productDescriptionFromFields respects OPENAI on/off', async () => {
        const { AIService } = require('../src/ai/ai.service');
        const svc = new AIService();
        delete process.env.OPENAI_API_KEY;
        const a = await svc.productDescriptionFromFields({ name: 'N', type: 'bond', tenure: 12, yield: 10, risk: 'low' });
        process.env.OPENAI_API_KEY = 'k';
        const b = await svc.productDescriptionFromFields({ name: 'N', type: 'bond', tenure: 12, yield: 10, risk: 'low' });
        expect(typeof a).toBe('string');
        expect(typeof b).toBe('string');
    });
    it('summarizeErrorsPerUser pluralizes correctly', async () => {
        const { AIService } = require('../src/ai/ai.service');
        const svc = new AIService();
        const one = await svc.summarizeErrorsPerUser([{ status_code: 500 }]);
        const two = await svc.summarizeErrorsPerUser([{ status_code: 400 }, { status_code: 404 }]);
        expect(one.note).toMatch(/1 error/);
        expect(two.note).toMatch(/2 errors/);
    });
});
//# sourceMappingURL=ai.service.more.spec.js.map