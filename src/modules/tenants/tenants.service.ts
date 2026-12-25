import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from './tenant.entity';
import { PlanCode, TenantStatus } from '../../common/enums';
import { PLAN_CATALOG } from '../billing/plans.catalog';

export interface CreateTenantInput {
  name: string;
  slug: string;
  ownerEmail: string;
  planCode?: PlanCode;
}

@Injectable()
/**
 * TenantsService for the Humenex API.
 * Contains tenant-scoped business rules and data access.
 */
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenants: Repository<Tenant>,
  ) {}

  async create(input: CreateTenantInput): Promise<Tenant> {
    const existing = await this.tenants.findOne({ where: { slug: input.slug } });
    if (existing) throw new ConflictException('Tenant slug already in use');

    const planCode = input.planCode ?? PlanCode.FREE;
    const plan = PLAN_CATALOG.find((p) => p.code === planCode) ?? PLAN_CATALOG[0];

    const tenant = this.tenants.create({
      name: input.name,
      slug: input.slug,
      ownerEmail: input.ownerEmail.toLowerCase().trim(),
      planCode,
      status: TenantStatus.ACTIVE,
      seatLimit: plan.seatLimit,
    });
    return this.tenants.save(tenant);
  }

  async findById(id: string): Promise<Tenant> {
    const tenant = await this.tenants.findOne({ where: { id } });
    if (!tenant) throw new NotFoundException('Tenant not found');
    return tenant;
  }

  async findBySlug(slug: string): Promise<Tenant | null> {
    return this.tenants.findOne({ where: { slug } });
  }
}
