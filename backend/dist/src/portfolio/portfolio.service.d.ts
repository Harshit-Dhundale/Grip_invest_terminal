import { PrismaService } from '../prisma/prisma.service';
type RiskKey = 'low' | 'moderate' | 'high';
export declare class PortfolioService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getInsights(userId: string): Promise<{
        totalInvested: number;
        allocationPct: Record<RiskKey, number>;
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
export {};
