import { Injectable, NotFoundException,BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateStudentDto } from './dto/update-student.dto';
import { AdminUpdateStudentDto } from './dto/admin-update-student.dto';
import { ApplicationStatus } from '@prisma/client';
import { ProfileExtensionsDto } from './dto/profile-extensions.dto';
import { BulkImportDto } from './dto/bulk-import.dto';
import { ExportFilterDto } from './dto/export-filter.dto'; // <-- Make sure to import this

@Injectable()
export class StudentsService {
  constructor(private prisma: PrismaService) {}

  async updateProfile(userId: string, dto: UpdateStudentDto) {
    // We can safely use .update() now because auth.service.ts created the row during registration!
    const studentProfile = await this.prisma.student.update({
      where: { userId: userId },
      data: { ...dto },
    });

    return studentProfile;
  }
  async adminOverrideProfile(studentId: string, dto: AdminUpdateStudentDto) {
    // 1. Verify the student profile exists
    const student = await this.prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      throw new NotFoundException('Student profile records not found.');
    }

    // 2. Destructure fields safely
    const { placementStatus, isEligible, cgpa } = dto;

    // 3. Update the fields on the Student table
    return this.prisma.student.update({
      where: { id: studentId },
      data: {
        ...(isEligible !== undefined && { isEligible }),
        ...(cgpa !== undefined && { cgpa }),
        ...(placementStatus && { status: placementStatus }), // Maps to the new status string field
      },
    });
  }
  async updateProfileExtensions(userId: string, dto: ProfileExtensionsDto) {
    // 1. Verify the student profile exists for this authenticated user ID
    const student = await this.prisma.student.findUnique({
      where: { userId },
    });

    if (!student) {
      throw new NotFoundException('Student profile not found. Complete basic registration first.');
    }

    // 2. Overwrite the database arrays with the new payload state matrix
    return this.prisma.student.update({
      where: { userId },
      data: {
        ...(dto.achievements && { achievements: dto.achievements }),
        ...(dto.certifications && { certifications: dto.certifications }),
        ...(dto.internships && { internships: dto.internships }),
      },
    });
  }
  // Proposed logic for src/students/students.service.ts
async bulkImportPlacements(csvRows: any[]) {
  const summary = { updated: 0, skipped: 0 };

  for (const row of csvRows) {
    // 1. Instantly look up the student in constant O(1)-style DB time using their unique Roll Number
    const student = await this.prisma.student.findUnique({
      where: { rollNumber: row.RollNumber }
    });

    if (student) {
      // 2. Auto-Status Synchronization
      await this.prisma.student.update({
        where: { rollNumber: row.RollNumber },
        data: { 
          status: 'PLACED',
          // Optionally link company tracking or roles here
        }
      });
      summary.updated++;
    } else {
      summary.skipped++;
    }
  }
  return summary;
}


  async importPlacementsFromCSV(dto: BulkImportDto) {
    const lines = dto.csvText.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length < 2) {
      throw new BadRequestException('The provided CSV payload must contain at least a header row and one data row.');
    }

    // 1. Parse headers dynamically to locate column index configurations
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const rollIndex = headers.indexOf('rollnumber');
    const companyIndex = headers.indexOf('company');

    if (rollIndex === -1 || companyIndex === -1) {
      throw new BadRequestException('Invalid CSV structure. Headers must explicitly include "RollNumber" and "Company".');
    }

    const summary = { totalProcessed: 0, updatedProfiles: 0, skippedRecords: 0 };
    const dataRows = lines.slice(1);

    // 2. Iterate through rows and execute O(1) style state modifications
    for (const row of dataRows) {
      const columns = row.split(',').map(c => c.trim());
      if (columns.length <= Math.max(rollIndex, companyIndex)) continue; // Skip malformed rows safely

      const targetRollNumber = columns[rollIndex];
      const targetCompany = columns[companyIndex];

      summary.totalProcessed++;

      // Find the student profile via their unique roll number indexed column
      const studentExists = await this.prisma.student.findUnique({
        where: { rollNumber: targetRollNumber },
      });

      if (studentExists) {
        // Auto-Status Synchronization: Update state matching the criteria
        await this.prisma.student.update({
          where: { rollNumber: targetRollNumber },
          data: {
            status: 'PLACED',
          },
        });
        summary.updatedProfiles++;
      } else {
        summary.skippedRecords++;
      }
    }

    return {
      message: 'Bulk asynchronous import pipeline run finalized.',
      results: summary,
    };
  }
  
  async exportStudentsToCSV(filter: ExportFilterDto): Promise<string> {
    // 1. Fetch targeted student matrices based on the coordinator's active filter settings
    const students = await this.prisma.student.findMany({
      where: {
        ...(filter.status && { status: filter.status }),
      },
      include: {
        user: { select: { email: true } } // Grab the connected user's official email anchor
      },
      orderBy: { rollNumber: 'asc' } // Keep the spreadsheet organized alphabetically by Roll Number
    });

    // 2. Define the flat header matrix row mapping
    const csvHeaders = 'RollNumber,Email,Department,YearOfStudy,CGPA,PlacementStatus\n';

    // 3. Map database objects dynamically into safe flat data layout text streams
    const csvRows = students.map((student) => {
      // Clean string values of any accidental commas to prevent column shifting issues
      const cleanRoll = student.rollNumber.replace(/,/g, '');
      const cleanEmail = student.user.email.replace(/,/g, '');
      const cleanDept = student.department.replace(/,/g, '');
      
      return `${cleanRoll},${cleanEmail},${cleanDept},${student.yearOfStudy},${student.cgpa},${student.status}`;
    }).join('\n');

    return csvHeaders + csvRows;
  }
}