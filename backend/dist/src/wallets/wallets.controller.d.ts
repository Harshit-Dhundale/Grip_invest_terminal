import { WalletsService } from './wallets.service';
import { TopupDto } from '../products/dto/topup.dto';
export declare class WalletsController {
    private svc;
    constructor(svc: WalletsService);
    me(user: any): Promise<{
        id: string;
        user_id: string;
        balance: import("@prisma/client/runtime/library").Decimal;
    }>;
    topup(user: any, body: TopupDto, key: string): Promise<import("./wallets.service").TopupResponse>;
}
