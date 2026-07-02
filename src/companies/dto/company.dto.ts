import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUrl, IsOptional } from 'class-validator';

export class CreateCompanyDto {
  @ApiProperty({ example: 'Google' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'https://www.google.com' })
  @IsOptional()
  @IsUrl({}, { message: 'Please provide a valid website URL' })
  website?: string; // <-- Added the '?' here

  @ApiPropertyOptional({ example: 'A leading global technology company' })
  @IsString()
  @IsOptional()
  description?: string;
}