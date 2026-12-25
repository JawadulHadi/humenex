import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base.entity';
import { EnrollmentStatus } from '../../../common/enums';

@Entity('enrollments')
/**
 * Enrollment database entity.
 * Represents a tenant-scoped persisted record.
 */
export class Enrollment extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @Index()
  @Column({ type: 'uuid' })
  courseId!: string;

  @Index()
  @Column({ type: 'uuid' })
  personId!: string;

  @Column({ type: 'enum', enum: EnrollmentStatus, default: EnrollmentStatus.ENROLLED })
  status!: EnrollmentStatus;

  @Column({ type: 'int', default: 0 })
  progressPercent!: number;
}

