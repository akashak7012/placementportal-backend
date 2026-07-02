import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobDto } from './dto/create-job.dto';

@Injectable()
export class JobsService {
  constructor(private prisma: PrismaService) {}
  
  async createJob(dto: CreateJobDto) {
    // 1. Verify the targeted company actually exists
    const company = await this.prisma.company.findUnique({
      where: { id: dto.companyId },
    });

    if (!company) {
      throw new NotFoundException('Target company not found.');
    }

    // 2. Create the Job Role
    return this.prisma.jobRole.create({
      data: {
        companyId: dto.companyId,
        title: dto.title,
        description: dto.description,
        requirements: dto.requirements,
        ctc: dto.ctc,
        deadline: new Date(dto.deadline),
      },
    });
  }
  async findAllJobs() {
  return this.prisma.jobRole.findMany({
    where: { isActive: true },
    include: {
      company: {
        select: {
          name: true,
          website: true,
          isActive: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' }, // Newest drives first
  });
}
}