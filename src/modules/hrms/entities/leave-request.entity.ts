import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base.entity';

export type LeaveStatus = 'pending' | 'approved' | 'rejected';

@Entity('leave_requests')
/**
 * LeaveRequest database entity.
 * Represents a tenant-scoped persisted record.
 */
export class LeaveRequest extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @Index()
  @Column({ type: 'uuid' })
  employeeId!: string;

  @Column({ type: 'varchar', length: 40 })
  type!: string; // annual, sick, unpaid, etc.

  @Column({ type: 'date' })
  startDate!: string;

  @Column({ type: 'date' })
  endDate!: string;

  @Column({ type: 'varchar', length: 20, default: 'pending' })
  status!: LeaveStatus;

  @Column({ type: 'varchar', length: 500, nullable: true })
  reason!: string | null;
}

