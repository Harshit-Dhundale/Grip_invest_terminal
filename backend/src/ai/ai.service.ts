// src/ai/ai.service.ts
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private get enabled() {
    return !!process.env.OPENAI_API_KEY;
  }

  async suggestPasswordImprovements(score: number, feedback: string[]): Promise<string[]> {
    // zxcvbn-like feedback passthrough; if we had an LLM we’d expand.
    if (this.enabled) {
      // Here you'd call OpenAI with your prompt; omitted to keep zero-dependency.
    }
    const recs = [...feedback];
    if (score < 3) recs.push('Use 12+ chars with symbols, numbers & mixed case.');
    return recs.slice(0, 4);
  }

  async productDescriptionFromFields(fields: {
    name: string;
    type: string;
    tenure: number;
    yield: number;
    risk: string;
  }): Promise<string> {
    if (!this.enabled) {
      return `${fields.name} is a ${fields.risk}-risk ${fields.type.toUpperCase()} with ${fields.tenure}-month tenure targeting ~${fields.yield}% p.a. returns.`;
    }
    // Otherwise, call OpenAI; fallback above ensures offline runs.
    return `${fields.name} is a ${fields.risk}-risk ${fields.type.toUpperCase()} with ${fields.tenure}-month tenure targeting ~${fields.yield}% p.a. returns.`;
  }

  async recommendProductsByRisk(products: any[], userRisk: string) {
    // Simple heuristic ranking by matching risk then by highest yield
    return products
      .map((p) => ({ ...p, rank: p.risk_level === userRisk ? 0 : 1 }))
      .sort((a, b) => a.rank - b.rank || Number(b.annual_yield) - Number(a.annual_yield));
  }

  async portfolioInsights(investments: any[]) {
    // Summarize risk distribution & top yield product
    const byRisk = investments.reduce((acc, inv) => {
      acc[inv.product.risk_level] = (acc[inv.product.risk_level] || 0) + Number(inv.amount);
      return acc;
    }, {} as Record<string, number>);
    return {
      totalInvested: investments.reduce((s, i) => s + Number(i.amount), 0),
      riskSplit: byRisk,
      note: 'Consider diversifying towards low/moderate risk if skewed.',
    };
  }

  // Minimal, stable summary with a friendly note for all cases
  async summarizeErrorsPerUser(logs: any[]) {
    const totalErrors = (logs ?? []).filter((x) => (x?.status_code ?? 0) >= 400).length;
    const note =
      !logs || logs.length === 0
        ? 'no errors in the provided window'
        : totalErrors > 0
          ? `found ${totalErrors} error${totalErrors > 1 ? 's' : ''}`
          : 'no errors found';

    return {
      totalErrors,
      note,
    };
  }
}
