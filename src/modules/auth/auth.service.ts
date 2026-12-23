import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DataSource, EntityManager, LessThan, Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { User } from './user.entity';
import { RefreshToken } from './refresh-token.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { Tenant } from '../tenants/tenant.entity';
import { Subscription } from '../billing/subscription.entity';
import { PlanCode, SubscriptionStatus, TenantStatus, UserRole } from '../../common/enums';
import { PLAN_CATALOG } from '../billing/plans.catalog';

export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; firstName: string; lastName: string; role: UserRole; tenantId: string };
  tenant: { id: string; name: string; slug: string; planCode: PlanCode };
}

const ROTATION_GRACE_MS = 30_000;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(RefreshToken) private readonly refreshTokens: Repository<RefreshToken>,
    private readonly dataSource: DataSource,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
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

      const session = await this.issueSession(user, manager);
      return { user, tenant, ...session };
    });

    return {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
      user: this.safeUser(result.user),
      tenant: { id: result.tenant.id, name: result.tenant.name, slug: result.tenant.slug, planCode: result.tenant.planCode },
    };
  }

  async login(dto: LoginDto): Promise<AuthTokenResponse> {
    const email = dto.email.toLowerCase().trim();
    const user = await this.users.findOne({ where: { email } });
    if (!user || !user.isActive) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const tenant = await this.dataSource.getRepository(Tenant).findOne({ where: { id: user.tenantId } });
    if (!tenant) throw new UnauthorizedException('Workspace not found');
    await this.cleanupTokens(user.id).catch(() => undefined);
    return this.buildTokenResponse(user, tenant);
  }

  async refresh(refreshToken: string): Promise<AuthTokenResponse> {
    const tokenHash = this.hashToken(refreshToken);
    return this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(RefreshToken);
      const now = new Date();

      // Atomic consume: only an unrevoked, unexpired token can be rotated.
      const updated = await repo.createQueryBuilder()
        .update(RefreshToken)
        .set({ revokedAt: now })
        .where('tokenHash = :tokenHash', { tokenHash })
        .andWhere('"revokedAt" IS NULL')
        .andWhere('"expiresAt" > :now', { now })
        .returning(['userId', 'tenantId'])
        .execute();

      let row = (updated.raw?.[0] as { userId: string; tenantId: string } | undefined);

      // Grace window for lost-response retries: if token was just rotated, allow a retry.
      if (!row) {
        const existing = await repo.findOne({ where: { tokenHash } });
        const recentlyRevoked = existing?.revokedAt && (now.getTime() - existing.revokedAt.getTime()) <= ROTATION_GRACE_MS;
        if (!existing || !recentlyRevoked || existing.expiresAt.getTime() <= now.getTime()) {
          throw new UnauthorizedException('Invalid or expired refresh token');
        }
        row = { userId: existing.userId, tenantId: existing.tenantId };
      }

      const user = await manager.getRepository(User).findOne({ where: { id: row.userId, tenantId: row.tenantId } });
      if (!user || !user.isActive) throw new UnauthorizedException('Invalid session');
      const tenant = await manager.getRepository(Tenant).findOne({ where: { id: row.tenantId } });
      if (!tenant) throw new UnauthorizedException('Workspace not found');

      const session = await this.issueSession(user, manager);
      return {
        accessToken: session.accessToken,
        refreshToken: session.refreshToken,
        user: this.safeUser(user),
        tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, planCode: tenant.planCode },
      };
    });
  }

  async logout(refreshToken: string): Promise<{ success: boolean }> {
    const tokenHash = this.hashToken(refreshToken);
    await this.refreshTokens.createQueryBuilder()
      .update(RefreshToken)
      .set({ revokedAt: new Date() })
      .where('tokenHash = :tokenHash', { tokenHash })
      .andWhere('"revokedAt" IS NULL')
      .execute();
    return { success: true };
  }

  async getMe(userId: string): Promise<Omit<AuthTokenResponse, 'accessToken' | 'refreshToken'>> {
    const user = await this.users.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    const tenant = await this.dataSource.getRepository(Tenant).findOne({ where: { id: user.tenantId } });
    if (!tenant) throw new UnauthorizedException('Workspace not found');
    return {
      user: this.safeUser(user),
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, planCode: tenant.planCode },
    };
  }

  private async buildTokenResponse(user: User, tenant: { id: string; name: string; slug: string; planCode: PlanCode }): Promise<AuthTokenResponse> {
    const session = await this.issueSession(user);
    return {
      accessToken: session.accessToken,
      refreshToken: session.refreshToken,
      user: this.safeUser(user),
      tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, planCode: tenant.planCode },
    };
  }

  private async issueSession(user: User, manager?: EntityManager): Promise<{ accessToken: string; refreshToken: string }> {
    const repo = (manager ?? this.dataSource.manager).getRepository(RefreshToken);
    const payload = { sub: user.id, tenantId: user.tenantId, email: user.email, role: user.role };
    const accessToken = this.jwt.sign(payload, {
      expiresIn: this.config.get<string>('JWT_EXPIRES_IN') ?? '15m',
    });

    const refreshToken = randomBytes(48).toString('hex');
    const tokenHash = this.hashToken(refreshToken);
    const daysRaw = this.config.get<string>('REFRESH_TOKEN_DAYS');
    const days = Number.isFinite(Number(daysRaw)) && Number(daysRaw) > 0 ? Number(daysRaw) : 30;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + days);

    await repo.save(repo.create({
      userId: user.id,
      tenantId: user.tenantId,
      tokenHash,
      expiresAt,
      revokedAt: null,
    }));

    return { accessToken, refreshToken };
  }

  private async cleanupTokens(userId: string): Promise<void> {
    const cutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    await this.refreshTokens.delete({ userId, expiresAt: LessThan(new Date()) });
    await this.refreshTokens.createQueryBuilder()
      .delete()
      .where('"userId" = :userId', { userId })
      .andWhere('"revokedAt" IS NOT NULL')
      .andWhere('"revokedAt" < :cutoff', { cutoff })
      .execute();
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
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
