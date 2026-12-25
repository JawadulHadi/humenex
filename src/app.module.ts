import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import databaseConfig from './config/database.config';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './modules/auth/auth.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { BillingModule } from './modules/billing/billing.module';
import { PeopleModule } from './modules/people/people.module';
import { AtsModule } from './modules/ats/ats.module';
import { HrmsModule } from './modules/hrms/hrms.module';
import { LmsModule } from './modules/lms/lms.module';
import { PayrollModule } from './modules/payroll/payroll.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [databaseConfig] }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    DatabaseModule,
    AuthModule,
    TenantsModule,
    BillingModule,
    PeopleModule,
    AtsModule,
    HrmsModule,
    LmsModule,
    PayrollModule,
  ],
  controllers: [AppController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
/**
 * AppModule for the Humenex API.
 * NestJS module wiring for this domain.
 */
export class AppModule {}
