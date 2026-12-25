import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { LmsService } from './lms.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateCourseDto } from './dto/create-course.dto';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { ImportCoursesDto } from './dto/import-courses.dto';

@Controller('lms')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.HR, UserRole.LND)
/**
 * LmsController for the Humenex API.
 * Exposes tenant-scoped HTTP endpoints with validation and auth guards.
 */
export class LmsController {
  constructor(private readonly lms: LmsService) {}

  @Post('courses')
  createCourse(@CurrentUser() user: AuthUser, @Body() dto: CreateCourseDto) {
    return this.lms.createCourse(user.tenantId, dto);
  }

  @Post('courses/seed-samples')
  seedSampleCourses(@CurrentUser() user: AuthUser) {
    return this.lms.seedSampleCourses(user.tenantId);
  }

  @Post('courses/import')
  importCourses(@CurrentUser() user: AuthUser, @Body() dto: ImportCoursesDto) {
    return this.lms.importCourses(user.tenantId, dto);
  }

  @Get('courses')
  listCourses(@CurrentUser() user: AuthUser) {
    return this.lms.listCourses(user.tenantId);
  }

  @Get('courses/:id')
  getCourse(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.lms.getCourse(user.tenantId, id);
  }

  @Patch('courses/:id')
  updateCourse(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateCourseDto) {
    return this.lms.updateCourse(user.tenantId, id, dto);
  }

  @Post('enrollments')
  enroll(@CurrentUser() user: AuthUser, @Body() dto: CreateEnrollmentDto) {
    return this.lms.enroll(user.tenantId, dto);
  }

  @Get('enrollments')
  listEnrollments(
    @CurrentUser() user: AuthUser,
    @Query('courseId', new ParseUUIDPipe({ optional: true })) courseId?: string,
    @Query('personId', new ParseUUIDPipe({ optional: true })) personId?: string,
  ) {
    return this.lms.listEnrollments(user.tenantId, { courseId, personId });
  }

  @Get('enrollments/:id')
  getEnrollment(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.lms.getEnrollment(user.tenantId, id);
  }

  @Patch('enrollments/:id')
  updateEnrollment(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateEnrollmentDto) {
    return this.lms.updateEnrollment(user.tenantId, id, dto);
  }
}

