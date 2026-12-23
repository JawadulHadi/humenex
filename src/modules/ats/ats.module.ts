import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AtsController } from './ats.controller';
import { AtsService } from './ats.service';
import { Job } from './entities/job.entity';
import { Application } from './entities/application.entity';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [TypeOrmModule.forFeature([Job, Application]), BillingModule],
  controllers: [AtsController],
  providers: [AtsService],
  exports: [AtsService],
})
export class AtsModule {}
