import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
export type TopupResponse = {
    ok: boolean;
    balance: string;
};
export declare class WalletsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    get(userId: string): Promise<{
        id: string;
        user_id: string;
        balance: Prisma.Decimal;
    }>;
    topup(userId: string, amount: number): Promise<{
        id: string;
        user_id: string;
        balance: Prisma.Decimal;
    }>;
    topupIdempotent(userId: string, amount: number, key: string): Promise<TopupResponse>;
}
