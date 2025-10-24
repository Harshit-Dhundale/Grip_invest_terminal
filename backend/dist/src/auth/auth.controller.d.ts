import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { RequestResetDto } from './dto/request-reset.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
export declare class AuthController {
    private svc;
    constructor(svc: AuthService);
    signup(dto: SignupDto): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            first_name: string;
            roles: string[];
        };
        passwordAdvice: string[];
    }>;
    login(dto: LoginDto): Promise<{
        token: string;
        user: {
            id: string;
            email: string;
            first_name: string;
            roles: string[];
        };
    }>;
    request(dto: RequestResetDto): Promise<{
        ok: boolean;
    }>;
    reset(dto: ResetPasswordDto): Promise<{
        ok: boolean;
    }>;
}
