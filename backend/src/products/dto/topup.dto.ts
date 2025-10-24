import { IsNumber, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class TopupDto {
  @ApiProperty() @IsNumber() @Min(1) amount!: number;
}
