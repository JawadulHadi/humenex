import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../common/base.entity';

export type PersonType = 'candidate' | 'employee' | 'alumni' | 'contractor';

@Entity('people')
/**
 * Person database entity.
 * Represents a tenant-scoped persisted record.
 */
export class Person extends BaseEntity {
  @Index()
  @Column({ type: 'uuid' })
  tenantId!: string;

  @Column({ type: 'varchar', length: 30, default: 'candidate' })
  personType!: PersonType;

  @Column({ type: 'varchar', length: 80 })
  firstName!: string;

  @Column({ type: 'varchar', length: 80 })
  lastName!: string;

  @Index()
  @Column({ type: 'varchar', length: 160 })
  email!: string;

  @Column({ type: 'varchar', length: 40, nullable: true })
  phone!: string | null;
}

