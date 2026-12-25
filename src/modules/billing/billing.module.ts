import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Subscription } from './subscription.entity';
import { Tenant } from '../tenants/tenant.entity';
import { BillingService } from './billing.service';
import { BillingController } from './billing.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Subscription, Tenant])],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
/**
 * BillingModule for the Humenex API.
 * NestJS module wiring for this domain.
 */
export class BillingModule {}
