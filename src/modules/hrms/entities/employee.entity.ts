import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base.entity';
import { EmploymentStatus } from '../../../common/enums';

@Entity('employees')
/**
 * Employee database entity.
 * Represents a tenant-scoped persisted record.
 */
export class Employee extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @Index()
  @Column({ type: 'uuid' })
  personId!: string;

  @Column({ type: 'varchar', length: 60, nullable: true })
  employeeNumber!: string | null;

  @Column({ type: 'uuid', nullable: true })
  departmentId!: string | null;

  @Column({ type: 'varchar', length: 120, nullable: true })
  title!: string | null;

  @Column({ type: 'enum', enum: EmploymentStatus, default: EmploymentStatus.ACTIVE })
  status!: EmploymentStatus;

  @Column({ type: 'date', nullable: true })
  hireDate!: string | null;

  @Column({ type: 'numeric', precision: 12, scale: 2, nullable: true })
  baseSalary!: string | null;
}

