import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsUUID, IsDateString, IsUrl } from 'class-validator';

export class CreateEventDto {
  @ApiPropertyOptional({ example: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d' })
  @IsOptional()
  @IsUUID('4')
  companyId?: string;

  @ApiProperty({ example: 'Google Pre-Placement Talk & Hiring Roadmap' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 'PPT', description: 'Options: PPT, SEMINAR, MOCK_TEST' })
  @IsNotEmpty()
  @IsString()
  eventType: string;

  @ApiProperty({ example: '2026-09-20T14:30:00Z' })
  @IsNotEmpty()
  @IsDateString()
  scheduledAt: Date;

  @ApiProperty({ example: 'Main Auditorium, NITPY Campus' })
  @IsNotEmpty()
  @IsString()
  venue: string;

  @ApiPropertyOptional({ example: 'https://forms.gle/xyz123PlacementRegister' })
  @IsOptional()
  @IsUrl({}, { message: 'Google Form link must be a valid URL string' })
  googleFormUrl?: string;
}