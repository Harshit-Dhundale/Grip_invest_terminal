import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { ProductFilterDto } from './dto/pagination.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class ProductsService {
    private prisma;
    private ai;
    constructor(prisma: PrismaService, ai: AIService);
    private isAdmin;
    list(): Promise<{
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
    }[]>;
    create(requestorEmail: string, dto: CreateProductDto): Promise<{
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
    }>;
    update(requestorEmail: string, id: string, dto: UpdateProductDto): Promise<{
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
    }>;
    remove(requestorEmail: string, id: string): Promise<{
        ok: boolean;
    }>;
    recommendForUser(userId: string): Promise<any[]>;
    listPaged(q: ProductFilterDto): Promise<{
        items: {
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
        }[];
        total: number;
        page: number;
        pageSize: number;
    }>;
}
