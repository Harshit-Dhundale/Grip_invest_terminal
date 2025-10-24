import { UsersService } from './users.service';
declare class RiskDto {
    risk_appetite: 'low' | 'moderate' | 'high';
}
export declare class UsersController {
    private readonly users;
    constructor(users: UsersService);
    me(user: any): import(".prisma/client").Prisma.Prisma__usersClient<{
        id: string;
        email: string;
        first_name: string;
        last_name: string;
        risk_appetite: import(".prisma/client").$Enums.RiskAppetite;
    }, null, import("@prisma/client/runtime/library").DefaultArgs>;
    updateRisk(user: any, body: RiskDto): import(".prisma/client").Prisma.Prisma__usersClient<{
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
export {};
