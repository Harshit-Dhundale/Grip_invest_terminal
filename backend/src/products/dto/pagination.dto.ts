import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNumber, IsOptional, IsPositive, Max, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class PaginationDto {
  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number) @IsInt() @Min(1) @IsOptional() page?: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @Type(() => Number) @IsInt() @Min(1) @Max(100) @IsOptional() pageSize?: number = 10;

  @ApiPropertyOptional({ enum: ['asc','desc'] })
  @IsOptional() @IsEnum(['asc','desc'] as any) sortDir?: 'asc'|'desc';

  @ApiPropertyOptional() @IsOptional() sortBy?: string;
}

export class ProductFilterDto extends PaginationDto {
  @ApiPropertyOptional({ enum: ['bond','fd','mf','etf','other'] })
  @IsOptional() investment_type?: 'bond'|'fd'|'mf'|'etf'|'other';

  @ApiPropertyOptional({ enum: ['low','moderate','high'] })
  @IsOptional() risk_level?: 'low'|'moderate'|'high';

  @ApiPropertyOptional() @Type(() => Number) @IsOptional() @IsNumber() min_yield?: number;
  @ApiPropertyOptional() @Type(() => Number) @IsOptional() @IsNumber() max_yield?: number;
}
