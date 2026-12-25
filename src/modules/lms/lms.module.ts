import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LmsController } from './lms.controller';
import { LmsService } from './lms.service';
import { Course } from './entities/course.entity';
import { Enrollment } from './entities/enrollment.entity';
import { BillingModule } from '../billing/billing.module';

@Module({
  imports: [TypeOrmModule.forFeature([Course, Enrollment]), BillingModule],
  controllers: [LmsController],
  providers: [LmsService],
  exports: [LmsService],
})
/**
 * LmsModule for the Humenex API.
 * NestJS module wiring for this domain.
 */
export class LmsModule {}
