import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base.entity';

@Entity('salary_structures')
/**
 * SalaryStructure database entity.
 * Represents a tenant-scoped persisted record.
 */
export class SalaryStructure extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @Index()
  @Column({ type: 'uuid' })
  employeeId!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2 })
  baseSalary!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  allowances!: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  deductions!: string;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency!: string;
}

