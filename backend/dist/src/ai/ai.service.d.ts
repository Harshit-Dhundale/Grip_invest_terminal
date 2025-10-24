export declare class AIService {
    private readonly logger;
    private get enabled();
    suggestPasswordImprovements(score: number, feedback: string[]): Promise<string[]>;
    productDescriptionFromFields(fields: {
        name: string;
        type: string;
        tenure: number;
        yield: number;
        risk: string;
    }): Promise<string>;
    recommendProductsByRisk(products: any[], userRisk: string): Promise<any[]>;
    portfolioInsights(investments: any[]): Promise<{
        totalInvested: any;
        riskSplit: any;
        note: string;
    }>;
    summarizeErrorsPerUser(logs: any[]): Promise<{
        totalErrors: number;
        note: string;
    }>;
}
