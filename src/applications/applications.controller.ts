import { Controller, Post, Body, UseGuards, Request, Get,Patch } from '@nestjs/common'; // <-- Added Get here
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ApplicationsService } from './applications.service';
import { ApplyJobDto } from './dto/apply-job.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Param } from '@nestjs/common'; // <-- Added Param here
import { ManualStatusDto } from './dto/manual-status.dto';


@ApiTags('Applications')
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post('apply')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit an application for a job vacancy' })
  @ApiResponse({ status: 201, description: 'Application successfully submitted.' })
  applyToJob(@Request() req, @Body() dto: ApplyJobDto) {
    return this.applicationsService.applyToJob(req.user.userId, dto);
  }

  @Get('my-applications')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get application history for the logged-in student' })
  getMyApplications(@Request() req) {
    return this.applicationsService.getStudentApplications(req.user.userId);
  }

  @Get('all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PR', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all applications across the campus (PR/Admin only)' })
  getAll() {
    return this.applicationsService.getAllApplications();
  }
  @Patch(':id/manual-status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT') // Restricted strictly to Student profile roles
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Manually override personal application pipeline tracker visual state (Student only)' })
  @ApiResponse({ status: 200, description: 'Application visual stepper updated successfully.' })
  manualStatusUpdate(
    @Param('id') id: string,
    @Request() req,
    @Body() dto: ManualStatusDto,
  ) {
    return this.applicationsService.updateManualStatus(req.user.userId, id, dto.status);
  }
}