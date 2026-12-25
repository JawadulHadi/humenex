import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base.entity';
import { PayrollRunStatus } from '../../../common/enums';

@Entity('payroll_runs')
/**
 * PayrollRun database entity.
 * Represents a tenant-scoped persisted record.
 */
export class PayrollRun extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @Column({ type: 'varchar', length: 20 })
  period!: string; // e.g. 2026-12

  @Column({ type: 'enum', enum: PayrollRunStatus, default: PayrollRunStatus.DRAFT })
  status!: PayrollRunStatus;

  @Column({ type: 'timestamptz', nullable: true })
  processedAt!: Date | null;
}

