import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { AtsService } from './ats.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateJobDto } from './dto/create-job.dto';
import { CreateApplicationDto } from './dto/create-application.dto';

@Controller('ats')
@UseGuards(JwtAuthGuard)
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

  @Post('applications')
  createApplication(@CurrentUser() user: AuthUser, @Body() dto: CreateApplicationDto) {
    return this.ats.createApplication(user.tenantId, dto);
  }

  @Get('applications')
  listApplications(@CurrentUser() user: AuthUser, @Query('jobId') jobId?: string) {
    return this.ats.listApplications(user.tenantId, jobId);
  }
}
