import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    // 1. Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) throw new ConflictException('Email already in use');

    // 2. Hash the password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // 3. Create the base User in the database
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashedPassword,
        role: dto.role,
      },
    });
    // 2. If it is a student, auto-extract all details and create the profile
    if (user.role === 'STUDENT') {
      const rawRoll = user.email.split('@')[0]; // e.g., 'cs24b1053'
      const rollNumber = rawRoll.toUpperCase(); // 'CS24B1053'
      
      // Extract the first 2 letters for the branch
      const branchCode = rawRoll.substring(0, 2).toLowerCase(); // 'cs'
      
      // Extract the next 2 numbers for the year they joined
      const batchYear = parseInt(rawRoll.substring(2, 4), 10); // 24
      
      // Calculate current year of study (Assuming current year is 2026)
      const currentYear = new Date().getFullYear(); // 2026
      const joinedYear = 2000 + batchYear; // 2024
      const yearOfStudy = currentYear - joinedYear; // 2 (2nd Year)

      // Dictionary to map branch codes to full names
      const departmentMap: Record<string, string> = {
        'cs': 'Computer Science and Engineering',
        'ec': 'Electronics and Communication Engineering',
        'ee': 'Electrical and Electronics Engineering',
        'me': 'Mechanical Engineering',
        'ce': 'Civil Engineering',
      };

      // Lookup the department, fallback to 'Unknown' if someone has a weird email
      const fullDepartmentName = departmentMap[branchCode] || 'Unknown Department';

      await this.prisma.student.create({
        data: {
          userId: user.id,
          rollNumber: rollNumber,
          department: fullDepartmentName, // This fixes the TypeScript error!
          cgpa: 0,
          yearOfStudy: yearOfStudy,     
          // Note: If you want to save the 'yearOfStudy', you would need to add it to schema.prisma first!
        }
      });
    }
    // 4. Generate JWT Token
    return this.signToken(user.id, user.email, user.role);
  }

  async login(dto: LoginDto) {
    // 1. Find the user
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    // 2. Verify password
    const isPasswordValid = await bcrypt.compare(dto.password, user.password);
    if (!isPasswordValid) throw new UnauthorizedException('Invalid credentials');

    // 3. Generate JWT Token
    return this.signToken(user.id, user.email, user.role);
  }

  // Helper function to create the JWT Token
  private async signToken(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };
    const token = await this.jwtService.signAsync(payload);
    
    return {
      access_token: token,
      user: { id: userId, email, role }
    };
  }
}