import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApplyJobDto } from './dto/apply-job.dto';

@Injectable()
export class ApplicationsService {
  constructor(private prisma: PrismaService) {}

  async applyToJob(userId: string, dto: ApplyJobDto) {
    const student = await this.prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found. Please complete your profile first.');
    }

    if (!student.isEligible) {
      throw new ForbiddenException('You are currently marked as ineligible for placement drives.');
    }

    const job = await this.prisma.jobRole.findUnique({
      where: { id: dto.jobId },
    });

    if (!job) {
      throw new NotFoundException('The targeted job vacancy does not exist.');
    }

    if (new Date() > new Date(job.deadline)) {
      throw new BadRequestException('The application deadline for this job position has expired.');
    }

    try {
      return await this.prisma.application.create({
        data: {
          jobId: dto.jobId,
          studentId: student.id,
        },
      });
    } catch (error) {
      throw new BadRequestException('You have already submitted an application for this position.');
    }
  }

  // 1. Fetch logged-in student's personal application history
  async getStudentApplications(userId: string) {
    return this.prisma.application.findMany({
      where: {
        student: { userId: userId },
      },
      include: {
        job: {
          include: {
            company: { select: { name: true } },
          },
        },
      },
      orderBy: { appliedAt: 'desc' },
    });
  }

  // 2. Fetch master tracking list for PR coordinators & admins
  async getAllApplications() {
    return this.prisma.application.findMany({
      include: {
        student: {
          select: { 
            rollNumber: true, 
            department: true, 
            cgpa: true,
            user: { select: { email: true } }
          },
        },
        job: {
          select: { 
            title: true, 
            ctc: true,
            company: { select: { name: true } }
          },
        },
      },
      orderBy: { appliedAt: 'desc' },
    });
  }
  async updateManualStatus(userId: string, applicationId: string, targetStatus: string) {
    // 1. Fetch the target application along with its structural student owner
    const application = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { student: true },
    });

    if (!application) {
      throw new NotFoundException('Target application record not found.');
    }

    // 2. Security Barrier: Verify the application belongs to the current logged-in user identity
    if (application.student.userId !== userId) {
      throw new ForbiddenException('Security violation: You are not authorized to alter this application timeline state.');
    }

    // 3. Commit the state machine transition override
    return this.prisma.application.update({
      where: { id: applicationId },
      data: { status: targetStatus as any }, // Casts safely to your ApplicationStatus database type
    });
  }
}