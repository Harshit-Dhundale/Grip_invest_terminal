import { PrismaService } from '../prisma/prisma.service';
import { AIService } from '../ai/ai.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
export declare class AuthService {
    private prisma;
    private ai;
    constructor(prisma: PrismaService, ai: AIService);
    private buildRoles;
    private sign;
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
    requestPasswordReset(email: string): Promise<{
        ok: boolean;
    }>;
    resetPassword(email: string, otp: string, newPassword: string): Promise<{
        ok: boolean;
    }>;
}
