import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Person } from './person.entity';

export interface CreatePersonInput {
  tenantId: string;
  personType: 'candidate' | 'employee' | 'alumni' | 'contractor';
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
}

@Injectable()
/**
 * PeopleService for the Humenex API.
 * Contains tenant-scoped business rules and data access.
 */
export class PeopleService {
  constructor(
    @InjectRepository(Person)
    private readonly people: Repository<Person>,
  ) {}

  async create(input: CreatePersonInput): Promise<Person> {
    const person = this.people.create({
      tenantId: input.tenantId,
      personType: input.personType,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email.toLowerCase().trim(),
      phone: input.phone ?? null,
    });
    return this.people.save(person);
  }

  async listByTenant(tenantId: string): Promise<Person[]> {
    return this.people.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }

  async findById(tenantId: string, id: string): Promise<Person | null> {
    return this.people.findOne({ where: { id, tenantId } });
  }
}
