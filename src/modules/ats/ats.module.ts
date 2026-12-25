import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AtsController } from './ats.controller';
import { AtsService } from './ats.service';
import { Job } from './entities/job.entity';
import { Application } from './entities/application.entity';
import { BillingModule } from '../billing/billing.module';
import { HrmsModule } from '../hrms/hrms.module';
import { PeopleModule } from '../people/people.module';

@Module({
  imports: [TypeOrmModule.forFeature([Job, Application]), BillingModule, HrmsModule, PeopleModule],
  controllers: [AtsController],
  providers: [AtsService],
  exports: [AtsService],
})
/**
 * AtsModule for the Humenex API.
 * NestJS module wiring for this domain.
 */
export class AtsModule {}

