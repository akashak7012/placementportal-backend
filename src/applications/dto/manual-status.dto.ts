import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ManualStatusDto {
  @ApiProperty({ 
    example: 'SHORTLISTED', 
    description: 'Values must match your backend schema choices (e.g., PENDING, SHORTLISTED, INTERVIEW_SCHEDULED, REJECTED, HIRED)' 
  })
  @IsNotEmpty()
  @IsString()
  status: string;
}