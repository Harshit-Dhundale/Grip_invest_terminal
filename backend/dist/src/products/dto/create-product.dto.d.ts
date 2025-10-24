export declare class CreateProductDto {
    name: string;
    investment_type: 'bond' | 'fd' | 'mf' | 'etf' | 'other';
    tenure_months: number;
    annual_yield: number;
    risk_level: 'low' | 'moderate' | 'high';
    min_investment: number;
    max_investment?: number;
    description?: string;
}
