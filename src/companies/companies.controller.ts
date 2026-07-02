import { Controller, Post, Body, UseGuards, Patch, Param, Delete } from '@nestjs/common'; // <-- Added Patch, Param, Delete
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CompaniesService } from './companies.service';
import { CreateCompanyDto } from './dto/company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@ApiTags('Companies')
@Controller('companies')
@UseGuards(JwtAuthGuard, RolesGuard) // Protect all administrative management operations
@Roles('PR', 'ADMIN')
@ApiBearerAuth()
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  @ApiOperation({ summary: 'Onboard a new company profile (PR/Admin only)' })
  create(@Body() dto: CreateCompanyDto) {
    return this.companiesService.createCompany(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modify company metadata details (PR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Company details updated successfully.' })
  update(@Param('id') id: string, @Body() dto: UpdateCompanyDto) {
    return this.companiesService.updateCompany(id, dto);
  }

  @Patch(':id/toggle-active')
  @ApiOperation({ summary: 'Toggle company active state for student visibility (PR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Company visibility status flipped.' })
  toggleStatus(@Param('id') id: string) {
    return this.companiesService.toggleActiveStatus(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Permanently hard-delete a company and its dependencies (PR/Admin only)' })
  @ApiResponse({ status: 200, description: 'Company completely removed.' })
  remove(@Param('id') id: string) {
    return this.companiesService.removeCompany(id);
  }
}