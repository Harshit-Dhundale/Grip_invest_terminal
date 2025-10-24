import { ProductsService } from './products.service';
import { ProductFilterDto } from './dto/pagination.dto';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
export declare class ProductsController {
    private svc;
    constructor(svc: ProductsService);
    list(q: ProductFilterDto): Promise<{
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
    recommend(user: any): Promise<any[]>;
    create(user: any, dto: CreateProductDto): Promise<{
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
    update(user: any, id: string, dto: UpdateProductDto): Promise<{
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
    remove(user: any, id: string): Promise<{
        ok: boolean;
    }>;
}
