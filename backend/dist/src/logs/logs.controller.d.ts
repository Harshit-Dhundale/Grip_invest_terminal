import { LogsService } from './logs.service';
export declare class LogsController {
    private svc;
    constructor(svc: LogsService);
    list(userId?: string, email?: string, page?: string, pageSize?: string): Promise<{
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
    summary(userId?: string, email?: string): Promise<{
        totalErrors: number;
        note: string;
    }>;
}
