import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { PlanCode, TenantStatus } from '../../common/enums';

@Entity('tenants')
/**
 * Tenant database entity.
 * Represents a tenant-scoped persisted record.
 */
export class Tenant extends BaseEntity {
  @Column({ type: 'varchar', length: 160 })
  name!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 80 })
  slug!: string;

  @Column({ type: 'enum', enum: TenantStatus, default: TenantStatus.ACTIVE })
  status!: TenantStatus;

  @Column({ type: 'enum', enum: PlanCode, default: PlanCode.FREE })
  planCode!: PlanCode;

  @Column({ type: 'varchar', length: 160 })
  ownerEmail!: string;

  @Column({ type: 'int', default: 5 })
  seatLimit!: number;
}

