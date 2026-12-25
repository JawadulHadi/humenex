import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { HrmsService } from './hrms.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { UpdateLeaveStatusDto } from './dto/update-leave-status.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';

@Controller('hrms')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.HR, UserRole.MANAGER)
/**
 * HrmsController for the Humenex API.
 * Exposes tenant-scoped HTTP endpoints with validation and auth guards.
 */
export class HrmsController {
  constructor(private readonly hrms: HrmsService) {}

  @Post('departments')
  createDepartment(@CurrentUser() user: AuthUser, @Body() dto: CreateDepartmentDto) {
    return this.hrms.createDepartment(user.tenantId, dto);
  }

  @Get('departments')
  listDepartments(@CurrentUser() user: AuthUser) {
    return this.hrms.listDepartments(user.tenantId);
  }

  @Get('departments/:id')
  getDepartment(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.hrms.getDepartment(user.tenantId, id);
  }

  @Patch('departments/:id')
  updateDepartment(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateDepartmentDto) {
    return this.hrms.updateDepartment(user.tenantId, id, dto);
  }

  @Post('employees')
  createEmployee(@CurrentUser() user: AuthUser, @Body() dto: CreateEmployeeDto) {
    return this.hrms.createEmployee(user.tenantId, dto);
  }

  @Get('employees')
  listEmployees(@CurrentUser() user: AuthUser) {
    return this.hrms.listEmployees(user.tenantId);
  }

  @Get('employees/:id')
  getEmployee(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.hrms.getEmployee(user.tenantId, id);
  }

  @Patch('employees/:id')
  updateEmployee(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateEmployeeDto) {
    return this.hrms.updateEmployee(user.tenantId, id, dto);
  }

  @Post('leave-requests')
  createLeave(@CurrentUser() user: AuthUser, @Body() dto: CreateLeaveRequestDto) {
    return this.hrms.createLeaveRequest(user.tenantId, dto);
  }

  @Get('leave-requests')
  listLeaves(
    @CurrentUser() user: AuthUser,
    @Query('employeeId') employeeId?: string,
    @Query('status') status?: 'pending' | 'approved' | 'rejected',
  ) {
    return this.hrms.listLeaveRequests(user.tenantId, { employeeId, status });
  }

  @Get('leave-requests/:id')
  getLeave(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.hrms.getLeaveRequest(user.tenantId, id);
  }

  @Patch('leave-requests/:id/status')
  updateLeaveStatus(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateLeaveStatusDto) {
    return this.hrms.updateLeaveStatus(user.tenantId, id, dto.status);
  }
}

