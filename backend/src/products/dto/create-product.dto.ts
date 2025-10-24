import { IsEnum, IsNumber, IsOptional, IsPositive, IsString, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty() @IsString() name!: string;
  @ApiProperty({ enum: ['bond','fd','mf','etf','other'] })
  @IsEnum(['bond','fd','mf','etf','other'] as any) investment_type!: 'bond'|'fd'|'mf'|'etf'|'other';
  @ApiProperty() @IsPositive() tenure_months!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(100) annual_yield!: number;
  @ApiProperty({ enum: ['low','moderate','high'] })
  @IsEnum(['low','moderate','high'] as any) risk_level!: 'low'|'moderate'|'high';
  @ApiProperty() @IsNumber() @Min(0) min_investment!: number;
  @ApiProperty({ required: false }) @IsOptional() @IsNumber() @Min(0) max_investment?: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() description?: string;
}
