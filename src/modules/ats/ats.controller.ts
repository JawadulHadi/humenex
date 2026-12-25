import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AtsService } from './ats.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateJobDto } from './dto/create-job.dto';
import { CreateApplicationDto } from './dto/create-application.dto';
import { HireApplicationDto } from './dto/hire-application.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { UpdateJobStatusDto } from './dto/update-job-status.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';

@Controller('ats')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.HR, UserRole.RECRUITER)
/**
 * AtsController for the Humenex API.
 * Exposes tenant-scoped HTTP endpoints with validation and auth guards.
 */
export class AtsController {
  constructor(private readonly ats: AtsService) {}

  @Post('jobs')
  createJob(@CurrentUser() user: AuthUser, @Body() dto: CreateJobDto) {
    return this.ats.createJob(user.tenantId, dto);
  }

  @Get('jobs')
  listJobs(@CurrentUser() user: AuthUser) {
    return this.ats.listJobs(user.tenantId);
  }

  @Get('jobs/:id')
  getJob(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.ats.getJob(user.tenantId, id);
  }

  @Patch('jobs/:id')
  updateJob(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateJobDto) {
    return this.ats.updateJob(user.tenantId, id, dto);
  }

  @Patch('jobs/:id/status')
  updateJobStatus(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateJobStatusDto) {
    return this.ats.updateJobStatus(user.tenantId, id, dto.status);
  }

  @Post('applications')
  createApplication(@CurrentUser() user: AuthUser, @Body() dto: CreateApplicationDto) {
    return this.ats.createApplication(user.tenantId, dto);
  }

  @Get('applications')
  listApplications(@CurrentUser() user: AuthUser, @Query('jobId') jobId?: string) {
    return this.ats.listApplications(user.tenantId, jobId);
  }

  @Get('applications/:id')
  getApplication(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.ats.getApplication(user.tenantId, id);
  }

  @Patch('applications/:id')
  updateApplication(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateApplicationDto) {
    return this.ats.updateApplication(user.tenantId, id, dto);
  }

  @Patch('applications/:id/status')
  updateApplicationStatus(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateApplicationStatusDto) {
    return this.ats.updateApplicationStatus(user.tenantId, id, dto.status);
  }

  @Post('applications/:id/hire')
  hireApplication(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: HireApplicationDto) {
    return this.ats.hireApplication(user.tenantId, id, dto);
  }
}


