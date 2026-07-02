import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ExportFilterDto {
  @ApiPropertyOptional({ example: 'PLACED', description: 'Filter export by status column parameters (e.g. PLACED, UNPLACED)' })
  @IsOptional()
  @IsString()
  status?: string;
}