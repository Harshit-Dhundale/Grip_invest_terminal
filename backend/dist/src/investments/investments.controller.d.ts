import { InvestmentsService } from './investments.service';
import { AIService } from '../ai/ai.service';
import { InvestDto } from '../products/dto/invest.dto';
export declare class InvestmentsController {
    private svc;
    private ai;
    constructor(svc: InvestmentsService, ai: AIService);
    invest(user: any, body: InvestDto, key: string): Promise<any>;
    portfolio(user: any): Promise<{
        insights: {
            totalInvested: any;
            riskSplit: any;
            note: string;
        };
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
                annual_yield: import("@prisma/client/runtime/library").Decimal;
                risk_level: import(".prisma/client").$Enums.RiskLevel;
                min_investment: import("@prisma/client/runtime/library").Decimal;
                max_investment: import("@prisma/client/runtime/library").Decimal | null;
                description: string | null;
            };
        } & {
            id: string;
            user_id: string;
            product_id: string;
            amount: import("@prisma/client/runtime/library").Decimal;
            invested_at: Date;
            status: import(".prisma/client").$Enums.InvestmentStatus;
            expected_return: import("@prisma/client/runtime/library").Decimal | null;
            maturity_date: Date | null;
        })[];
    }>;
}
