import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from './user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { TenantsService } from '../tenants/tenants.service';
import { BillingService } from '../billing/billing.service';
import { PlanCode, UserRole } from '../../common/enums';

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
    private readonly tenants: TenantsService,
    private readonly billing: BillingService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthTokenResponse> {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.users.findOne({ where: { email } });
    if (existing) throw new ConflictException('Email is already registered');

    const planCode = dto.planCode ?? PlanCode.FREE;
    const tenant = await this.tenants.create({
      name: dto.companyName,
      slug: dto.slug,
      ownerEmail: email,
      planCode,
    });

    await this.billing.createDefaultSubscription(tenant.id, planCode);

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.users.create({
      tenantId: tenant.id,
      email,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role: UserRole.OWNER,
      isActive: true,
    });
    const saved = await this.users.save(user);

    return this.buildTokenResponse(saved, tenant);
  }

  async login(dto: LoginDto): Promise<AuthTokenResponse> {
    const email = dto.email.toLowerCase().trim();
    const user = await this.users.findOne({ where: { email } });
    if (!user || !user.isActive) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const tenant = await this.tenants.findById(user.tenantId);
    return this.buildTokenResponse(user, tenant);
  }

  async getMe(userId: string): Promise<Omit<AuthTokenResponse, 'accessToken'>> {
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    const tenant = await this.tenants.findById(user.tenantId);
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
