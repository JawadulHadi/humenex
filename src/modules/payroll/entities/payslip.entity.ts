import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base.entity';

@Entity('payslips')
/**
 * Payslip database entity.
 * Represents a tenant-scoped persisted record.
 */
export class Payslip extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @Index()
  @Column({ type: 'uuid' })
  payrollRunId!: string;

  @Index()
  @Column({ type: 'uuid' })
  employeeId!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  grossPay!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  totalDeductions!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  netPay!: string;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency!: string;
}

