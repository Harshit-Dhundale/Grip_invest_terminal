import { PrismaService } from '../prisma/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    me(id: string): import(".prisma/client").Prisma.Prisma__usersClient<{
        id: string;
        email: string;
        first_name: string;
        last_name: string;
        risk_appetite: import(".prisma/client").$Enums.RiskAppetite;
    }, null, import("@prisma/client/runtime/library").DefaultArgs>;
    updateRisk(id: string, risk: 'low' | 'moderate' | 'high'): import(".prisma/client").Prisma.Prisma__usersClient<{
        id: string;
        email: string;
        first_name: string;
        last_name: string | null;
        password_hash: string;
        risk_appetite: import(".prisma/client").$Enums.RiskAppetite;
        created_at: Date;
        updated_at: Date;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
}
