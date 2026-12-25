import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { PlanCode, UserRole } from '../../common/enums';
import { ChangePlanDto } from './dto/change-plan.dto';

@Controller('billing')
/**
 * BillingController for the Humenex API.
 * Exposes tenant-scoped HTTP endpoints with validation and auth guards.
 */
export class BillingController {
  constructor(private readonly billing: BillingService) {}

  @Get('plans')
  plans() {
    return { plans: this.billing.listPlans() };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Get('subscription')
  async mySubscription(@CurrentUser() user: AuthUser) {
    const subscription = await this.billing.getSubscriptionForTenant(user.tenantId);
    const plan = this.billing.getPlan(subscription.planCode);
    return { subscription, plan };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @Get('usage')
  async usage(@CurrentUser() user: AuthUser) {
    return this.billing.getUsage(user.tenantId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.OWNER, UserRole.ADMIN)
  @Post('change-plan')
  async changePlan(@CurrentUser() user: AuthUser, @Body() body: ChangePlanDto) {
    return this.billing.changePlan(user.tenantId, body.planCode as PlanCode);
  }
}

