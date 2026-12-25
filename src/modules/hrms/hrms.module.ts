import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HrmsController } from './hrms.controller';
import { HrmsService } from './hrms.service';
import { Department } from './entities/department.entity';
import { Employee } from './entities/employee.entity';
import { LeaveRequest } from './entities/leave-request.entity';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [TypeOrmModule.forFeature([Department, Employee, LeaveRequest]), BillingModule],
  controllers: [HrmsController],
  providers: [HrmsService],
  exports: [HrmsService],
})
/**
 * HrmsModule for the Humenex API.
 * NestJS module wiring for this domain.
 */
export class HrmsModule {}
