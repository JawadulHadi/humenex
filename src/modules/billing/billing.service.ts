import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlanCode, SubscriptionStatus } from '../../common/enums';
import { Tenant } from '../tenants/tenant.entity';
import { Subscription } from './subscription.entity';
import { PLAN_CATALOG, PlanDefinition } from './plans.catalog';

@Injectable()
/**
 * BillingService for the Humenex API.
 * Contains tenant-scoped business rules and data access.
 */
export class BillingService {
  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptions: Repository<Subscription>,
    @InjectRepository(Tenant)
    private readonly tenants: Repository<Tenant>,
  ) {}

  listPlans(): PlanDefinition[] {
    return PLAN_CATALOG;
  }

  getPlan(code: PlanCode): PlanDefinition {
    const plan = PLAN_CATALOG.find((p) => p.code === code);
    if (!plan) throw new NotFoundException(`Plan ${code} not found`);
    return plan;
  }

  async getSubscriptionForTenant(tenantId: string): Promise<Subscription> {
    const sub = await this.subscriptions.findOne({ where: { tenantId } });
    if (!sub) throw new NotFoundException('Subscription not found for tenant');
    return sub;
  }

  async createDefaultSubscription(tenantId: string, planCode: PlanCode): Promise<Subscription> {
    const plan = this.getPlan(planCode);
    const now = new Date();
    const periodEnd = new Date(now);
    periodEnd.setDate(periodEnd.getDate() + 30);
    const sub = this.subscriptions.create({
      tenantId,
      planCode,
      status: SubscriptionStatus.ACTIVE,
      seats: plan.seatLimit,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      externalCustomerId: null,
      externalSubscriptionId: null,
    });
    return this.subscriptions.save(sub);
  }

  async changePlan(tenantId: string, planCode: PlanCode): Promise<{ subscription: Subscription; plan: PlanDefinition }> {
    const plan = this.getPlan(planCode);
    const sub = await this.getSubscriptionForTenant(tenantId);
    if (sub.planCode === planCode) {
      throw new BadRequestException(`Tenant is already on the ${planCode} plan`);
    }
    sub.planCode = planCode;
    sub.seats = plan.seatLimit;
    sub.status = SubscriptionStatus.ACTIVE;
    sub.currentPeriodStart = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 30);
    sub.currentPeriodEnd = end;
    // NOTE: In production, create/confirm payment via Stripe here before activating.
    const saved = await this.subscriptions.save(sub);

    await this.tenants.update({ id: tenantId }, { planCode, seatLimit: plan.seatLimit });
    return { subscription: saved, plan };
  }

  async assertModuleEnabled(tenantId: string, module: string): Promise<void> {
    const sub = await this.getSubscriptionForTenant(tenantId);
    const plan = this.getPlan(sub.planCode);
    if (!plan.modules.includes(module)) {
      throw new ForbiddenException(
        `Module '${module}' is not available on the ${plan.name} plan. Please upgrade.`,
      );
    }
  }

  async assertSeatAvailable(tenantId: string, currentCount: number): Promise<void> {
    const sub = await this.getSubscriptionForTenant(tenantId);
    const plan = this.getPlan(sub.planCode);
    if (currentCount >= plan.seatLimit) {
      throw new ForbiddenException(
        `Seat limit reached (${plan.seatLimit}) on the ${plan.name} plan. Please upgrade to add more people.`,
      );
    }
  }

  async getUsage(tenantId: string) {
    const sub = await this.getSubscriptionForTenant(tenantId);
    const plan = this.getPlan(sub.planCode);
    return {
      plan,
      subscription: sub,
      limits: {
        seats: plan.seatLimit,
        modules: plan.modules,
      },
    };
  }
}
