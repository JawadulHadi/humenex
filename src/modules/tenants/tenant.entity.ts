import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';
import { PlanCode, TenantStatus } from '../../common/enums';

@Entity('tenants')
export class Tenant extends BaseEntity {
  @Column({ length: 160 })
  name!: string;

  @Index({ unique: true })
  @Column({ length: 80 })
  slug!: string;

  @Column({ type: 'enum', enum: TenantStatus, default: TenantStatus.ACTIVE })
  status!: TenantStatus;

  @Column({ type: 'enum', enum: PlanCode, default: PlanCode.FREE })
  planCode!: PlanCode;

  @Column({ length: 160 })
  ownerEmail!: string;

  @Column({ type: 'int', default: 5 })
  seatLimit!: number;
}
