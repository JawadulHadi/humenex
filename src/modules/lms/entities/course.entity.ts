import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base.entity';
import { CourseStatus } from '../../../common/enums';

@Entity('courses')
/**
 * Course database entity.
 * Represents a tenant-scoped persisted record.
 */
export class Course extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @Column({ type: 'varchar', length: 160 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'enum', enum: CourseStatus, default: CourseStatus.DRAFT })
  status!: CourseStatus;

  @Column({ type: 'int', default: 0 })
  durationMinutes!: number;
}

