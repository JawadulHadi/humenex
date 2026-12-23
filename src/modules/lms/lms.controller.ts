import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { LmsService } from './lms.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateCourseDto } from './dto/create-course.dto';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';

@Controller('lms')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.HR, UserRole.LND)
export class LmsController {
  constructor(private readonly lms: LmsService) {}

  @Post('courses')
  createCourse(@CurrentUser() user: AuthUser, @Body() dto: CreateCourseDto) {
    return this.lms.createCourse(user.tenantId, dto);
  }

  @Get('courses')
  listCourses(@CurrentUser() user: AuthUser) {
    return this.lms.listCourses(user.tenantId);
  }

  @Post('enrollments')
  enroll(@CurrentUser() user: AuthUser, @Body() dto: CreateEnrollmentDto) {
    return this.lms.enroll(user.tenantId, dto);
  }

  @Get('enrollments')
  listEnrollments(@CurrentUser() user: AuthUser) {
    return this.lms.listEnrollments(user.tenantId);
  }
}

