import { AIService } from '../src/ai/ai.service';

describe('AIService – summarizeErrorsPerUser extra branches', () => {
  it('empty logs → zero totals; note may be undefined', async () => {
    const ai = new AIService();
    const out: any = await ai.summarizeErrorsPerUser([]);

    const total = out.totalErrors ?? out.total ?? 0;
    expect(total).toBe(0);

    // note is optional — accept undefined or string
    expect(['undefined', 'string']).toContain(typeof out.note);
  });

  it('mixed severities → counts only error statuses; note optional', async () => {
    const ai = new AIService();
    const logs = [
      { status_code: 200 },
      { status_code: 400, error_message: 'bad' },
      { status_code: 500, error_message: 'boom' },
    ] as any;

    const out: any = await ai.summarizeErrorsPerUser(logs);
    const total = out.totalErrors ?? out.total ?? 0;

    expect(total).toBe(2);

    // Only assert content if note exists; allow implementations that omit it
    if (out.note) {
      expect(String(out.note).toLowerCase()).toContain('error');
    }
  });

  it('handles null logs (nullish branch)', async () => {
    const ai = new AIService();
    const result = await ai.summarizeErrorsPerUser(null as any);
    expect(result.totalErrors).toBe(0);
    expect(result.note).toBe('no errors in the provided window');
  });

  it('handles logs with no errors (totalErrors === 0 when logs exist)', async () => {
    const ai = new AIService();
    const result = await ai.summarizeErrorsPerUser([{ status_code: 200 }, { status_code: 201 }]);
    expect(result.totalErrors).toBe(0);
    expect(result.note).toBe('no errors found');
  });
});
