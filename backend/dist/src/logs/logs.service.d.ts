import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
export declare class LogsService {
    private prisma;
    private ai;
    constructor(prisma: PrismaService, ai: AIService);
    find({ userId, email }: {
        userId?: string;
        email?: string;
    }): import(".prisma/client").Prisma.PrismaPromise<{
        id: bigint;
        email: string | null;
        created_at: Date;
        user_id: string | null;
        endpoint: string;
        http_method: import(".prisma/client").$Enums.HttpMethod;
        status_code: number;
        error_message: string | null;
    }[]>;
    summarize({ userId, email }: {
        userId?: string;
        email?: string;
    }): Promise<{
        totalErrors: number;
        note: string;
    }>;
    findPaged({ userId, email, page, pageSize }: {
        userId?: string;
        email?: string;
        page?: number;
        pageSize?: number;
    }): Promise<{
        items: {
            id: bigint;
            email: string | null;
            created_at: Date;
            user_id: string | null;
            endpoint: string;
            http_method: import(".prisma/client").$Enums.HttpMethod;
            status_code: number;
            error_message: string | null;
        }[];
        total: number;
        page: number;
        pageSize: number;
    }>;
}
