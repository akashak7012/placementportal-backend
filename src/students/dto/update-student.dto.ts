import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray, IsUrl } from 'class-validator';

export class UpdateStudentDto {

  @ApiPropertyOptional({ example: ['Python', 'React'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];

  @ApiPropertyOptional({ example: 'https://linkedin.com/in/student' })
  @IsOptional()
  @IsUrl()
  resumeUrl?: string;
}