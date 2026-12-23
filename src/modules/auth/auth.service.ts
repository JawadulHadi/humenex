import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { DataSource, Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Tenant } from '../tenants/tenant.entity';
import { Subscription } from '../billing/subscription.entity';
import { PlanCode, SubscriptionStatus, TenantStatus, UserRole } from '../../common/enums';
import { PLAN_CATALOG } from '../billing/plans.catalog';

export interface AuthTokenResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: UserRole;
    tenantId: string;
  };
  tenant: {
    id: string;
    name: string;
    slug: string;
    planCode: PlanCode;
  };
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
    private readonly dataSource: DataSource,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthTokenResponse> {
    const email = dto.email.toLowerCase().trim();

    const result = await this.dataSource.transaction(async (manager) => {
      const userRepo = manager.getRepository(User);
      const tenantRepo = manager.getRepository(Tenant);
      const subRepo = manager.getRepository(Subscription);

      const existing = await userRepo.findOne({ where: { email } });
      if (existing) throw new ConflictException('Email is already registered');

      const existingSlug = await tenantRepo.findOne({ where: { slug: dto.slug } });
      if (existingSlug) throw new ConflictException('Workspace slug is already in use');

      const planCode = dto.planCode ?? PlanCode.FREE;
      const plan = PLAN_CATALOG.find((p) => p.code === planCode) ?? PLAN_CATALOG[0];

      const tenant = await tenantRepo.save(tenantRepo.create({
        name: dto.companyName,
        slug: dto.slug,
        ownerEmail: email,
        planCode,
        status: TenantStatus.ACTIVE,
        seatLimit: plan.seatLimit,
      }));

      const now = new Date();
      const periodEnd = new Date(now);
      periodEnd.setDate(periodEnd.getDate() + 30);
      await subRepo.save(subRepo.create({
        tenantId: tenant.id,
        planCode,
        status: SubscriptionStatus.ACTIVE,
        seats: plan.seatLimit,
        currentPeriodStart: now,
        currentPeriodEnd: periodEnd,
        externalCustomerId: null,
        externalSubscriptionId: null,
      }));

      const passwordHash = await bcrypt.hash(dto.password, 10);
      const user = await userRepo.save(userRepo.create({
        tenantId: tenant.id,
        email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: UserRole.OWNER,
        isActive: true,
      }));

      return { user, tenant };
    });

    return this.buildTokenResponse(result.user, result.tenant);
  }

  async login(dto: LoginDto): Promise<AuthTokenResponse> {
    const email = dto.email.toLowerCase().trim();
    const user = await this.users.findOne({ where: { email } });
    if (!user || !user.isActive) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const tenant = await this.dataSource.getRepository(Tenant).findOne({ where: { id: user.tenantId } });
    if (!tenant) throw new UnauthorizedException('Workspace not found');
    return this.buildTokenResponse(user, tenant);
  }

  async getMe(userId: string): Promise<Omit<AuthTokenResponse, 'accessToken'>> {
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    const tenant = await this.dataSource.getRepository(Tenant).findOne({ where: { id: user.tenantId } });
    if (!tenant) throw new UnauthorizedException('Workspace not found');
    return {
      user: this.safeUser(user),
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, planCode: tenant.planCode },
    };
  }

  private buildTokenResponse(user: User, tenant: { id: string; name: string; slug: string; planCode: PlanCode }): AuthTokenResponse {
    const payload = {
      sub: user.id,
      tenantId: user.tenantId,
      email: user.email,
      role: user.role,
    };
    return {
      accessToken: this.jwt.sign(payload),
      user: this.safeUser(user),
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, planCode: tenant.planCode },
    };
  }

  private safeUser(user: User) {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      tenantId: user.tenantId,
    };
  }
}
