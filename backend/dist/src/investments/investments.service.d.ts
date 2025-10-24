import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
export declare class InvestmentsService {
    private prisma;
    constructor(prisma: PrismaService);
    invest(userId: string, dto: {
        product_id: string;
        amount: number;
    }): Promise<{
        id: string;
        user_id: string;
        product_id: string;
        amount: Prisma.Decimal;
        invested_at: Date;
        status: import(".prisma/client").$Enums.InvestmentStatus;
        expected_return: Prisma.Decimal | null;
        maturity_date: Date | null;
    }>;
    investIdempotent(userId: string, dto: {
        product_id: string;
        amount: number;
    }, key: string): Promise<any>;
    portfolio(userId: string): Promise<{
        totalInvested: number;
        totalExpectedReturn: number;
        items: ({
            product: {
                id: string;
                created_at: Date;
                updated_at: Date;
                name: string;
                investment_type: import(".prisma/client").$Enums.InvestmentType;
                tenure_months: number;
                annual_yield: Prisma.Decimal;
                risk_level: import(".prisma/client").$Enums.RiskLevel;
                min_investment: Prisma.Decimal;
                max_investment: Prisma.Decimal | null;
                description: string | null;
            };
        } & {
            id: string;
            user_id: string;
            product_id: string;
            amount: Prisma.Decimal;
            invested_at: Date;
            status: import(".prisma/client").$Enums.InvestmentStatus;
            expected_return: Prisma.Decimal | null;
            maturity_date: Date | null;
        })[];
    }>;
}
