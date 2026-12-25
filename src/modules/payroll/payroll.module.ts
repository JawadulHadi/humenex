import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PayrollController } from './payroll.controller';
import { PayrollService } from './payroll.service';
import { SalaryStructure } from './entities/salary-structure.entity';
import { PayrollRun } from './entities/payroll-run.entity';
import { Payslip } from './entities/payslip.entity';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [TypeOrmModule.forFeature([SalaryStructure, PayrollRun, Payslip]), BillingModule],
  controllers: [PayrollController],
  providers: [PayrollService],
  exports: [PayrollService],
})
/**
 * PayrollModule for the Humenex API.
 * NestJS module wiring for this domain.
 */
export class PayrollModule {}
