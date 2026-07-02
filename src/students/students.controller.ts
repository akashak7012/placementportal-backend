import { Controller, Patch, Body, UseGuards, Request,Post } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { StudentsService } from './students.service';
import { UpdateStudentDto } from './dto/update-student.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard'; // The VIP Wristband Checker
import { AdminUpdateStudentDto } from './dto/admin-update-student.dto';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Param } from '@nestjs/common'; // <-- Added Param here
import { ProfileExtensionsDto } from './dto/profile-extensions.dto';
import { BulkImportDto } from './dto/bulk-import.dto';
import { Get, Query, Res } from '@nestjs/common'; // <-- Ensure Query and Res are imported from '@nestjs/common'
import * as Express from 'express';// <-- Import Response from the 'express' library package
import { ExportFilterDto } from './dto/export-filter.dto';

@ApiTags('Students') // Groups this in Swagger
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Patch('profile') // PATCH is the standard HTTP method for partial updates
  @UseGuards(JwtAuthGuard) // Tells the bouncer to protect this route
  @ApiBearerAuth() // Tells Swagger to show the padlock icon
  @ApiOperation({ summary: 'Update student profile details' })
  @ApiResponse({ status: 200, description: 'Profile successfully updated.' })
  @ApiResponse({ status: 401, description: 'Unauthorized. Token missing or invalid.' })
  updateProfile(@Request() req, @Body() dto: UpdateStudentDto) {
    // req.user.userId comes directly from the decrypted JWT token!
    // The Bouncer (DTO) has already verified the body.
    return this.studentsService.updateProfile(req.user.userId, dto);
  }

  // Ensure Patch and Param are added to your '@nestjs/common' imports at the top
  @Patch('admin/override/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('DEPARTMENTAL', 'ADMIN') // Lock out Students and regular PRs
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Administrative override of a students placement profile parameters (Admin/Faculty only)' })
  adminOverride(
    @Param('id') id: string, 
    @Body() dto: AdminUpdateStudentDto
  ) {
    return this.studentsService.adminOverrideProfile(id, dto);
  }

  @Patch('profile/extensions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT') // Guarded: Only students can dynamically modify their portfolios
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update student profile additions like Achievements, Certifications, and Internships arrays (Student only)' })
  @ApiResponse({ status: 200, description: 'Profile additions arrays updated cleanly.' })
  updateExtensions(
    @Request() req,
    @Body() dto: ProfileExtensionsDto
  ) {
    return this.studentsService.updateProfileExtensions(req.user.userId, dto);
  }

  @Post('admin/bulk-import')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PR', 'DEPARTMENTAL', 'ADMIN') // Strictly block access from standard student accounts
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Bulk import placement spreadsheet records to synchronize student profile statuses automatically (Coordinators only)' })
  @ApiResponse({ status: 200, description: 'CSV rows parsed and synchronized successfully.' })
  bulkImport(
    @Body() dto: BulkImportDto
  ) {
    return this.studentsService.importPlacementsFromCSV(dto);
  }

  @Get('admin/export-csv')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PR', 'DEPARTMENTAL', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Export filtered campus placement registry sheets as a downloadable flat CSV spreadsheet file (Coordinators only)' })
  async exportCSV(
    @Query() filter: ExportFilterDto,
    @Res() res: Express.Response // <-- Updated to Express.Response namespace
  ) {
    const csvContentText = await this.studentsService.exportStudentsToCSV(filter);
    
    const filename = filter.status 
      ? `nitpy_placement_report_${filter.status.toLowerCase()}.csv` 
      : 'nitpy_global_placement_report.csv';

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    
    return res.status(200).send(csvContentText);
  }
}