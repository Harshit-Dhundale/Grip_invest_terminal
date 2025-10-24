import { PortfolioService } from './portfolio.service';
import { Request } from 'express';
export declare class PortfolioController {
    private readonly portfolioService;
    constructor(portfolioService: PortfolioService);
    getInsights(req: Request & {
        user?: any;
    }): Promise<{
        totalInvested: number;
        allocationPct: Record<"low" | "moderate" | "high", number>;
        suggestions: string[];
        positions: {
            id: string;
            productId: string;
            productName: string;
            risk: import(".prisma/client").$Enums.RiskLevel;
            amount: number;
            expectedReturn: number;
            investedAt: Date;
        }[];
    }>;
}
