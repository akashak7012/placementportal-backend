import { Controller, Post, Body, UseGuards, Get } from '@nestjs/common'; // <-- Fixed: Added Get here
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JobsService } from './jobs.service';
import { CreateJobDto } from './dto/create-job.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Jobs')
@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('PR', 'ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Post a new placement drive (PR/Admin only)' })
  @ApiResponse({ status: 201, description: 'Job successfully created.' })
  createJob(@Body() dto: CreateJobDto) {
    return this.jobsService.createJob(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard) // Anyone logged in (Student/PR/Departmental/Admin) can view jobs
  @ApiOperation({ summary: 'Get all active job listings with company details' })
  findAll() {
    return this.jobsService.findAllJobs();
  }
}