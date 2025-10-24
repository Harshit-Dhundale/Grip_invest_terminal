"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ai_service_1 = require("../src/ai/ai.service");
describe('AIService – summarizeErrorsPerUser extra branches', () => {
    it('empty logs → zero totals; note may be undefined', async () => {
        var _a, _b;
        const ai = new ai_service_1.AIService();
        const out = await ai.summarizeErrorsPerUser([]);
        const total = (_b = (_a = out.totalErrors) !== null && _a !== void 0 ? _a : out.total) !== null && _b !== void 0 ? _b : 0;
        expect(total).toBe(0);
        expect(['undefined', 'string']).toContain(typeof out.note);
    });
    it('mixed severities → counts only error statuses; note optional', async () => {
        var _a, _b;
        const ai = new ai_service_1.AIService();
        const logs = [
            { status_code: 200 },
            { status_code: 400, error_message: 'bad' },
            { status_code: 500, error_message: 'boom' },
        ];
        const out = await ai.summarizeErrorsPerUser(logs);
        const total = (_b = (_a = out.totalErrors) !== null && _a !== void 0 ? _a : out.total) !== null && _b !== void 0 ? _b : 0;
        expect(total).toBe(2);
        if (out.note) {
            expect(String(out.note).toLowerCase()).toContain('error');
        }
    });
    it('handles null logs (nullish branch)', async () => {
        const ai = new ai_service_1.AIService();
        const result = await ai.summarizeErrorsPerUser(null);
        expect(result.totalErrors).toBe(0);
        expect(result.note).toBe('no errors in the provided window');
    });
    it('handles logs with no errors (totalErrors === 0 when logs exist)', async () => {
        const ai = new ai_service_1.AIService();
        const result = await ai.summarizeErrorsPerUser([{ status_code: 200 }, { status_code: 201 }]);
        expect(result.totalErrors).toBe(0);
        expect(result.note).toBe('no errors found');
    });
});
//# sourceMappingURL=ai.service.summarize.more.spec.js.map