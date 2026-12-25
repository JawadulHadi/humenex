import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { PayrollService } from './payroll.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../common/enums';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { UpsertSalaryStructureDto } from './dto/upsert-salary-structure.dto';
import { CreatePayrollRunDto } from './dto/create-payroll-run.dto';
import { UpdatePayrollRunStatusDto } from './dto/update-payroll-run-status.dto';

@Controller('payroll')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.PAYROLL)
/**
 * PayrollController for the Humenex API.
 * Exposes tenant-scoped HTTP endpoints with validation and auth guards.
 */
export class PayrollController {
  constructor(private readonly payroll: PayrollService) {}

  @Post('salary-structures')
  upsertStructure(@CurrentUser() user: AuthUser, @Body() dto: UpsertSalaryStructureDto) {
    return this.payroll.upsertSalaryStructure(user.tenantId, dto);
  }

  @Get('salary-structures')
  listStructures(@CurrentUser() user: AuthUser) {
    return this.payroll.listSalaryStructures(user.tenantId);
  }

  @Post('runs')
  createRun(@CurrentUser() user: AuthUser, @Body() dto: CreatePayrollRunDto) {
    return this.payroll.createRun(user.tenantId, dto);
  }

  @Get('runs')
  listRuns(@CurrentUser() user: AuthUser) {
    return this.payroll.listRuns(user.tenantId);
  }

  @Get('runs/:id')
  getRun(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.payroll.getRun(user.tenantId, id);
  }

  @Patch('runs/:id/status')
  updateRunStatus(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdatePayrollRunStatusDto) {
    return this.payroll.updateRunStatus(user.tenantId, id, dto.status);
  }

  @Get('payslips')
  listPayslips(@CurrentUser() user: AuthUser, @Query('runId') runId?: string) {
    return this.payroll.listPayslips(user.tenantId, runId);
  }

  @Get('payslips/:id')
  getPayslip(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.payroll.getPayslip(user.tenantId, id);
  }
}

