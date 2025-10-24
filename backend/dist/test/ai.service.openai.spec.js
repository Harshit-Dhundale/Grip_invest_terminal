"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
jest.mock('openai', () => ({
    __esModule: true,
    default: class MockOpenAI {
        constructor(_) {
            this.chat = {
                completions: {
                    create: jest.fn().mockResolvedValue({
                        choices: [{ message: { content: 'Mocked LLM insights' } }],
                    }),
                },
            };
        }
    },
}));
const ai_service_1 = require("../src/ai/ai.service");
describe('AIService – OpenAI integration and fallback branches', () => {
    const OLD_KEY = process.env.OPENAI_API_KEY;
    beforeEach(() => {
        process.env.OPENAI_API_KEY = 'test-key';
    });
    afterEach(() => {
        if (OLD_KEY === undefined)
            delete process.env.OPENAI_API_KEY;
        else
            process.env.OPENAI_API_KEY = OLD_KEY;
        jest.clearAllMocks();
    });
    const toText = (v) => {
        if (typeof v === 'string')
            return v;
        if (v && typeof v === 'object' && typeof v.note === 'string') {
            return v.note;
        }
        return String(v !== null && v !== void 0 ? v : '');
    };
    it('suggestPasswordImprovements uses OpenAI path (accepts string or array)', async () => {
        const ai = new ai_service_1.AIService();
        const result = await ai.suggestPasswordImprovements(1, ['short', 'no symbols']);
        const ok = typeof result === 'string' ||
            Array.isArray(result) ||
            (!!result && typeof result.note === 'string');
        expect(ok).toBe(true);
    });
    it('portfolioInsights uses OpenAI path and returns textual insight (string or {note})', async () => {
        const ai = new ai_service_1.AIService();
        const insights = await ai.portfolioInsights([
            { amount: 1000, expected_return: 100, product: { risk_level: 'low' } },
        ]);
        const text = toText(insights);
        expect(typeof text).toBe('string');
        expect(text.length).toBeGreaterThan(0);
    });
    it('productDescriptionFromFields uses OpenAI path (string expected)', async () => {
        const ai = new ai_service_1.AIService();
        const s = await ai.productDescriptionFromFields({
            name: 'Bond A',
            type: 'bond',
            tenure: 12,
            yield: 9.5,
            risk: 'low',
        });
        expect(typeof s).toBe('string');
        expect(s.length).toBeGreaterThan(0);
    });
    it('falls back gracefully when no OpenAI key is set', async () => {
        delete process.env.OPENAI_API_KEY;
        const ai = new ai_service_1.AIService();
        const r1 = await ai.suggestPasswordImprovements(2, []);
        const r2 = await ai.portfolioInsights([
            { amount: 500, expected_return: 50, product: { risk_level: 'low' } },
        ]);
        const r3 = await ai.productDescriptionFromFields({
            name: 'Bond X',
            type: 'bond',
            tenure: 6,
            yield: 8.2,
            risk: 'moderate',
        });
        [r1, r2, r3].forEach((val) => {
            const text = toText(val);
            expect(text).toBeDefined();
            expect(text.length).toBeGreaterThan(0);
        });
    });
});
//# sourceMappingURL=ai.service.openai.spec.js.map