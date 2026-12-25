import { Column, Entity, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { PlanCode, SubscriptionStatus } from '../../common/enums';
import { Tenant } from '../tenants/tenant.entity';

@Entity('subscriptions')
/**
 * Subscription database entity.
 * Represents a tenant-scoped persisted record.
 */
export class Subscription extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @ManyToOne(() => Tenant, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenantId' })
  tenant!: Tenant;

  @Column({ type: 'enum', enum: PlanCode, default: PlanCode.FREE })
  planCode!: PlanCode;

  @Column({ type: 'enum', enum: SubscriptionStatus, default: SubscriptionStatus.ACTIVE })
  status!: SubscriptionStatus;

  @Column({ type: 'int', default: 5 })
  seats!: number;

  @Column({ type: 'timestamptz', nullable: true })
  currentPeriodStart!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  currentPeriodEnd!: Date | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  externalCustomerId!: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  externalSubscriptionId!: string | null;
}

