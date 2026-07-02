import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyDto } from './dto/company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { NotFoundException } from '@nestjs/common';

@Injectable()
export class CompaniesService {
  constructor(private prisma: PrismaService) {}

  async createCompany(dto: CreateCompanyDto) {
    // 1. Check if a company with the same name already exists
    const existingCompany = await this.prisma.company.findUnique({
      where: { name: dto.name },
    });
    if (existingCompany) {
      throw new ConflictException('A company with this name is already registered');
    }

    // 2. TODO: Write the Prisma statement to create the company row
    // Hint: Use const company = await this.prisma.company.create({ ... })
    const company = await this.prisma.company.create({
        data:{
            ...dto
        }
    })
    
    // 3. TODO: Return the newly created company object
    return company;
  }
  async updateCompany(id: string, dto: UpdateCompanyDto) {
    const company = await this.prisma.company.findUnique({ where: { id } });
    if (!company) throw new NotFoundException('Target company profile not found.');

    // Catch duplicate name conflicts early if they are modifying the name field
    if (dto.name && dto.name !== company.name) {
      const existing = await this.prisma.company.findUnique({ where: { name: dto.name } });
      if (existing) throw new ConflictException('A company with this name already exists.');
    }

    return this.prisma.company.update({
      where: { id },
      data: dto,
    });
  }

  // 2. Soft Delete / Inactive Toggle Switch
  async toggleActiveStatus(id: string) {
    const company = await this.prisma.company.findUnique({ where: { id } });
    if (!company) throw new NotFoundException('Target company profile not found.');

    // Flip the boolean switch to its opposite value
    return this.prisma.company.update({
      where: { id },
      data: { isActive: !company.isActive },
    });
  }

  // 3. Hard Delete (Cascades down to its associated JobRoles via Schema settings)
  async removeCompany(id: string) {
    const company = await this.prisma.company.findUnique({ where: { id } });
    if (!company) throw new NotFoundException('Target company profile not found.');

    await this.prisma.company.delete({ where: { id } });
    return { message: 'Company record along with all associated job entries deleted completely.' };
  }
}