import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/base.entity';
@Entity('departments')
/**
 * Department database entity.
 * Represents a tenant-scoped persisted record.
 */
export class Department extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description!: string | null;
}

