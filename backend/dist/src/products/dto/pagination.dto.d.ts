export declare class PaginationDto {
    page?: number;
    pageSize?: number;
    sortDir?: 'asc' | 'desc';
    sortBy?: string;
}
export declare class ProductFilterDto extends PaginationDto {
    investment_type?: 'bond' | 'fd' | 'mf' | 'etf' | 'other';
    risk_level?: 'low' | 'moderate' | 'high';
    min_yield?: number;
    max_yield?: number;
}
