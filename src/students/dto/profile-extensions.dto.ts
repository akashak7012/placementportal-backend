import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsArray, IsString } from 'class-validator';

export class ProfileExtensionsDto {
  @ApiPropertyOptional({ example: ['Smart India Hackathon 2025 Team Leader', '1st Place Technical CrossCode'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true, message: 'Each achievement entry must be a valid text string' })
  achievements?: string[];

  @ApiPropertyOptional({ example: ['AWS Certified Cloud Practitioner', 'Advanced C++ GeeksforGeeks Certification'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true, message: 'Each certification entry must be a valid text string' })
  certifications?: string[];

  @ApiPropertyOptional({ example: ['AI Research Intern at Evoastra Ventures', 'Web Developer at IITM Park Workshops'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true, message: 'Each internship entry must be a valid text string' })
  internships?: string[];
}