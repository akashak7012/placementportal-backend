import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, Min, IsDateString, IsUUID } from 'class-validator';

export class CreateJobDto {
  @ApiProperty({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d' })
  @IsNotEmpty()
  @IsUUID('4')
  companyId: string; // <-- Brought this back so PRs can assign the job to a company

  @ApiProperty({ example: 'Software Engineer' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 'Full stack development role.' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ example: 'React, Node.js' })
  @IsNotEmpty()
  @IsString()
  requirements: string;

  @ApiProperty({ example: 14.0 })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  ctc: number;

  @ApiProperty({ example: '2026-12-31T23:59:59Z' })
  @IsNotEmpty()
  @IsDateString()
  deadline: Date;
}