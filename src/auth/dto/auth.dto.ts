// src/auth/dto/auth.dto.ts
import { IsEmail, IsEnum, IsNotEmpty, MinLength, Matches, ValidateIf } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({ example: 'cs22b1001@nitpy.ac.in' })
  @IsEmail({}, { message: 'Please provide a valid email format' })
  // This Regex ensures it starts with alphanumeric characters, followed exactly by @nitpy.ac.in
  @ValidateIf(o => o.role === 'STUDENT') // Only apply this strict check to students
  @Matches(/^[a-zA-Z0-9]+@nitpy\.ac\.in$/, { 
    message: 'Student email must be your valid college ID (e.g., cs22b1001@nitpy.ac.in)' 
  })
  email: string;

  @ApiProperty({ example: 'StrongPassword123!', minLength: 6 })
  @IsNotEmpty()
  @MinLength(6, { message: 'Password must be at least 6 characters long' })
  password: string;

  @ApiProperty({ enum: Role, example: Role.STUDENT })
  @IsEnum(Role, { message: 'Invalid role selected' })
  role: Role;
}

export class LoginDto {
  @ApiProperty({ example: 'student@nitpy.ac.in' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'StrongPassword123!' })
  @IsNotEmpty()
  password: string;
}