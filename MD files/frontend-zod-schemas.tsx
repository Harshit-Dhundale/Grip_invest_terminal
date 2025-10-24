/**
 * Frontend Zod Schemas
 * 
 * These schemas mirror the backend DTOs and Prisma types.
 * 
 * IMPORTANT: All Prisma Decimal fields are serialized as strings.
 * Use the coerceDecimal helper to convert to numbers for calculations.
 */

import { z } from 'zod';

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Coerce a decimal string to a number.
 * Backend sends decimals as strings (e.g., "1234.56").
 */
export const coerceDecimal = z.string().transform((val) => parseFloat(val));

/**
 * Optional decimal that may be null or undefined.
 */
export const optionalDecimal = z.string().nullable().optional().transform((val) => 
  val ? parseFloat(val) : null
);

// ============================================================================
// ENUMS
// ============================================================================

export const RiskAppetiteEnum = z.enum(['low', 'moderate', 'high']);
export type RiskAppetite = z.infer<typeof RiskAppetiteEnum>;

export const InvestmentTypeEnum = z.enum(['bond', 'fd', 'mf', 'etf', 'other']);
export type InvestmentType = z.infer<typeof InvestmentTypeEnum>;

export const RiskLevelEnum = z.enum(['low', 'moderate', 'high']);
export type RiskLevel = z.infer<typeof RiskLevelEnum>;

export const InvestmentStatusEnum = z.enum(['active', 'matured', 'cancelled']);
export type InvestmentStatus = z.infer<typeof InvestmentStatusEnum>;

export const HttpMethodEnum = z.enum(['GET', 'POST', 'PUT', 'DELETE']);
export type HttpMethod = z.infer<typeof HttpMethodEnum>;

export const SortDirEnum = z.enum(['asc', 'desc']);
export type SortDir = z.infer<typeof SortDirEnum>;

// ============================================================================
// AUTH DTOs
// ============================================================================

export const SignupDtoSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().optional(),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  risk_appetite: RiskAppetiteEnum.optional().default('moderate'),
});
export type SignupDto = z.infer<typeof SignupDtoSchema>;

export const LoginDtoSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginDto = z.infer<typeof LoginDtoSchema>;

export const RequestResetDtoSchema = z.object({
  email: z.string().email('Invalid email address'),
});
export type RequestResetDto = z.infer<typeof RequestResetDtoSchema>;

export const ResetPasswordDtoSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().min(1, 'OTP is required'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
});
export type ResetPasswordDto = z.infer<typeof ResetPasswordDtoSchema>;

// ============================================================================
// AUTH RESPONSES
// ============================================================================

export const UserResponseSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  first_name: z.string(),
  roles: z.array(z.string()),
});
export type UserResponse = z.infer<typeof UserResponseSchema>;

export const SignupResponseSchema = z.object({
  token: z.string(),
  user: UserResponseSchema,
  passwordAdvice: z.array(z.string()),
});
export type SignupResponse = z.infer<typeof SignupResponseSchema>;

export const LoginResponseSchema = z.object({
  token: z.string(),
  user: UserResponseSchema,
});
export type LoginResponse = z.infer<typeof LoginResponseSchema>;

export const ResetResponseSchema = z.object({
  ok: z.boolean(),
});
export type ResetResponse = z.infer<typeof ResetResponseSchema>;

// ============================================================================
// PRODUCT DTOs
// ============================================================================

export const CreateProductDtoSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  investment_type: InvestmentTypeEnum,
  tenure_months: z.number().int().positive('Tenure must be positive'),
  annual_yield: z.number().min(0).max(100, 'Yield must be between 0-100'),
  risk_level: RiskLevelEnum,
  min_investment: z.number().min(0, 'Min investment must be non-negative'),
  max_investment: z.number().min(0).optional(),
  description: z.string().optional(),
});
export type CreateProductDto = z.infer<typeof CreateProductDtoSchema>;

export const UpdateProductDtoSchema = CreateProductDtoSchema.partial();
export type UpdateProductDto = z.infer<typeof UpdateProductDtoSchema>;

export const InvestDtoSchema = z.object({
  product_id: z.string().min(1, 'Product ID is required'),
  amount: z.number().positive('Amount must be positive'),
});
export type InvestDto = z.infer<typeof InvestDtoSchema>;

export const TopupDtoSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
});
export type TopupDto = z.infer<typeof TopupDtoSchema>;

// ============================================================================
// PAGINATION & FILTERS
// ============================================================================

export const PaginationDtoSchema = z.object({
  page: z.number().int().min(1).optional().default(1),
  pageSize: z.number().int().min(1).max(100).optional().default(10),
  sortDir: SortDirEnum.optional(),
  sortBy: z.string().optional(),
});
export type PaginationDto = z.infer<typeof PaginationDtoSchema>;

export const ProductFilterDtoSchema = PaginationDtoSchema.extend({
  investment_type: InvestmentTypeEnum.optional(),
  risk_level: RiskLevelEnum.optional(),
  min_yield: z.number().optional(),
  max_yield: z.number().optional(),
});
export type ProductFilterDto = z.infer<typeof ProductFilterDtoSchema>;

// ============================================================================
// ENTITIES (Response Schemas)
// ============================================================================

export const ProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  investment_type: InvestmentTypeEnum,
  tenure_months: z.number().int(),
  annual_yield: z.string(), // Decimal as string
  risk_level: RiskLevelEnum,
  min_investment: z.string(), // Decimal as string
  max_investment: z.string().nullable().optional(), // Decimal as string
  description: z.string().nullable().optional(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});
export type Product = z.infer<typeof ProductSchema>;

/**
 * Product with parsed decimals for calculations.
 */
export const ProductParsedSchema = ProductSchema.extend({
  annual_yield: coerceDecimal,
  min_investment: coerceDecimal,
  max_investment: optionalDecimal,
});
export type ProductParsed = z.infer<typeof ProductParsedSchema>;

export const InvestmentSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  product_id: z.string().uuid(),
  amount: z.string(), // Decimal as string
  invested_at: z.string().datetime(),
  status: InvestmentStatusEnum,
  expected_return: z.string().nullable().optional(), // Decimal as string
  maturity_date: z.string().datetime().nullable().optional(),
});
export type Investment = z.infer<typeof InvestmentSchema>;

export const PortfolioItemSchema = InvestmentSchema.extend({
  product: ProductSchema,
});
export type PortfolioItem = z.infer<typeof PortfolioItemSchema>;

export const PortfolioResponseSchema = z.object({
  totalInvested: z.number(),
  totalExpectedReturn: z.number(),
  items: z.array(PortfolioItemSchema),
  insights: z.object({
    totalInvested: z.number(),
    riskSplit: z.record(z.number()),
    note: z.string(),
  }),
});
export type PortfolioResponse = z.infer<typeof PortfolioResponseSchema>;

export const WalletSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  balance: z.string(), // Decimal as string
});
export type Wallet = z.infer<typeof WalletSchema>;

export const UserSchema = z.object({
  id: z.string().uuid(),
  first_name: z.string(),
  last_name: z.string().nullable().optional(),
  email: z.string().email(),
  risk_appetite: RiskAppetiteEnum,
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});
export type User = z.infer<typeof UserSchema>;

export const TransactionLogSchema = z.object({
  id: z.number().int(),
  user_id: z.string().uuid().nullable().optional(),
  email: z.string().email().nullable().optional(),
  endpoint: z.string(),
  http_method: HttpMethodEnum,
  status_code: z.number().int(),
  error_message: z.string().nullable().optional(),
  created_at: z.string().datetime(),
});
export type TransactionLog = z.infer<typeof TransactionLogSchema>;

// ============================================================================
// PAGINATED RESPONSES
// ============================================================================

export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    total: z.number().int(),
    page: z.number().int(),
    pageSize: z.number().int(),
  });

export const ProductListResponseSchema = PaginatedResponseSchema(ProductSchema);
export type ProductListResponse = z.infer<typeof ProductListResponseSchema>;

export const LogListResponseSchema = PaginatedResponseSchema(TransactionLogSchema);
export type LogListResponse = z.infer<typeof LogListResponseSchema>;

// ============================================================================
// LOG SUMMARY
// ============================================================================

export const LogSummaryResponseSchema = z.object({
  totalErrors: z.number().int(),
  note: z.string(),
});
export type LogSummaryResponse = z.infer<typeof LogSummaryResponseSchema>;

// ============================================================================
// PROFILE DTOs
// ============================================================================

export const UpdateRiskDtoSchema = z.object({
  risk_appetite: RiskAppetiteEnum,
});
export type UpdateRiskDto = z.infer<typeof UpdateRiskDtoSchema>;

// ============================================================================
// HEALTH CHECK
// ============================================================================

export const HealthResponseSchema = z.object({
  service: z.enum(['ok']),
  db: z.enum(['ok', 'down']),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

// ============================================================================
// ERROR RESPONSES
// ============================================================================

export const ErrorResponseSchema = z.object({
  statusCode: z.number().int(),
  message: z.union([z.string(), z.array(z.string())]),
  error: z.string().optional(),
});
export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

// ============================================================================
// JWT PAYLOAD
// ============================================================================

export const JwtPayloadSchema = z.object({
  sub: z.string().uuid(), // User ID
  email: z.string().email(),
  roles: z.array(z.string()),
  iat: z.number().int(),
  exp: z.number().int(),
  iss: z.string(),
  aud: z.string(),
});
export type JwtPayload = z.infer<typeof JwtPayloadSchema>;

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format a decimal string as currency.
 * @param value - Decimal string from backend (e.g., "1234.56")
 * @returns Formatted string (e.g., "₹1,234.56")
 */
export function formatCurrency(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(num);
}

/**
 * Parse a decimal string to a number safely.
 * @param value - Decimal string from backend
 * @param defaultValue - Default value if parsing fails
 * @returns Parsed number
 */
export function parseDecimal(value: string | null | undefined, defaultValue = 0): number {
  if (!value) return defaultValue;
  const parsed = parseFloat(value);
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Check if user has admin role.
 * @param roles - Roles array from JWT payload
 * @returns True if user is admin
 */
export function isAdmin(roles: string[]): boolean {
  return roles.includes('admin');
}

/**
 * Decode JWT payload (client-side only, for UI logic).
 * WARNING: Do not use for security - always verify on server.
 * @param token - JWT token string
 * @returns Decoded payload or null
 */
export function decodeJwt(token: string): JwtPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = JSON.parse(atob(parts[1]));
    return JwtPayloadSchema.parse(payload);
  } catch {
    return null;
  }
}

/**
 * Check if JWT is expired.
 * @param token - JWT token string
 * @returns True if expired
 */
export function isJwtExpired(token: string): boolean {
  const payload = decodeJwt(token);
  if (!payload) return true;
  return Date.now() >= payload.exp * 1000;
}
