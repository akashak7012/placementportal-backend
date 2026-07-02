import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsBoolean, IsNumber, Min, Max, IsString } from 'class-validator';

export class AdminUpdateStudentDto {
  @ApiPropertyOptional({ example: false, description: 'Force toggle campus placement eligibility' })
  @IsOptional()
  @IsBoolean()
  isEligible?: boolean;

  @ApiPropertyOptional({ example: 'PLACED', description: 'Manually toggle placement state' })
  @IsOptional()
  @IsString()
  placementStatus?: string; // e.g., "PLACED", "UNPLACED"

  @ApiPropertyOptional({ example: 8.75 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(10)
  cgpa?: number;

  @ApiPropertyOptional({ example: '+919876543210' })
  @IsOptional()
  @IsString()
  phoneNumber?: string;
}