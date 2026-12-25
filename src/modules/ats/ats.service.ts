import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Not, Repository } from 'typeorm';
import { Job } from './entities/job.entity';
import { Application } from './entities/application.entity';
import { CreateJobDto } from './dto/create-job.dto';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateJobDto } from './dto/update-job.dto';
import { UpdateApplicationDto } from './dto/update-application.dto';
import { BillingService } from '../billing/billing.service';
import { PeopleService } from '../people/people.service';
import { ApplicationStatus, EmploymentStatus, JobStatus } from '../../common/enums';
import { HireApplicationDto } from './dto/hire-application.dto';
import { Employee } from '../hrms/entities/employee.entity';

@Injectable()
/**
 * AtsService for the Humenex API.
 * Contains tenant-scoped business rules and data access.
 */
export class AtsService {
  constructor(
    @InjectRepository(Job) private readonly jobs: Repository<Job>,
    @InjectRepository(Application) private readonly applications: Repository<Application>,
    private readonly billing: BillingService,
    private readonly people: PeopleService,
    private readonly dataSource: DataSource,
  ) {}

  async createJob(tenantId: string, dto: CreateJobDto) {
    await this.billing.assertModuleEnabled(tenantId, 'ats');
    return this.jobs.save(this.jobs.create({
      tenantId,
      title: dto.title,
      department: dto.department ?? null,
      location: dto.location ?? null,
      status: dto.status,
      description: dto.description ?? null,
    }));
  }

  listJobs(tenantId: string) {
    return this.jobs.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }

  async getJob(tenantId: string, id: string) {
    const job = await this.jobs.findOne({ where: { id, tenantId } });
    if (!job) throw new NotFoundException('Job not found');
    return job;
  }

  async updateJobStatus(tenantId: string, id: string, status: JobStatus) {
    await this.billing.assertModuleEnabled(tenantId, 'ats');
    await this.getJob(tenantId, id);
    await this.jobs.update({ id, tenantId }, { status });
    return this.getJob(tenantId, id);
  }

  async updateJob(tenantId: string, id: string, dto: UpdateJobDto) {
    await this.billing.assertModuleEnabled(tenantId, 'ats');
    await this.getJob(tenantId, id);

    const patch: Partial<Job> = {};
    if (dto.title !== undefined) patch.title = dto.title;
    if (dto.department !== undefined) patch.department = dto.department || null;
    if (dto.location !== undefined) patch.location = dto.location || null;
    if (dto.status !== undefined) patch.status = dto.status;
    if (dto.description !== undefined) patch.description = dto.description || null;

    if (Object.keys(patch).length > 0) {
      await this.jobs.update({ id, tenantId }, patch);
    }
    return this.getJob(tenantId, id);
  }

  async createApplication(tenantId: string, dto: CreateApplicationDto) {
    await this.billing.assertModuleEnabled(tenantId, 'ats');
    await this.getJob(tenantId, dto.jobId);
    const person = await this.people.findById(tenantId, dto.personId);
    if (!person) throw new NotFoundException('Person not found in this workspace');
    return this.applications.save(this.applications.create({
      tenantId,
      jobId: dto.jobId,
      personId: dto.personId,
      status: dto.status,
      source: dto.source ?? null,
      notes: dto.notes ?? null,
    }));
  }

  listApplications(tenantId: string, jobId?: string) {
    return this.applications.find({
      where: { tenantId, ...(jobId ? { jobId } : {}) },
      order: { createdAt: 'DESC' },
    });
  }

  async getApplication(tenantId: string, id: string) {
    const app = await this.applications.findOne({ where: { id, tenantId } });
    if (!app) throw new NotFoundException('Application not found');
    return app;
  }

  async updateApplicationStatus(tenantId: string, id: string, status: ApplicationStatus) {
    await this.billing.assertModuleEnabled(tenantId, 'ats');
    const app = await this.getApplication(tenantId, id);
    if (app.status === ApplicationStatus.HIRED && status !== ApplicationStatus.HIRED) {
      throw new BadRequestException('Hired applications cannot be moved back');
    }

    const result = await this.applications.update(
      { id, tenantId, status: app.status },
      { status },
    );
    if (!result.affected) {
      throw new BadRequestException('Application status changed concurrently. Please retry.');
    }
    return this.getApplication(tenantId, id);
  }

  async updateApplication(tenantId: string, id: string, dto: UpdateApplicationDto) {
    await this.billing.assertModuleEnabled(tenantId, 'ats');
    await this.getApplication(tenantId, id);

    const patch: Partial<Application> = {};
    if (dto.source !== undefined) patch.source = dto.source || null;
    if (dto.notes !== undefined) patch.notes = dto.notes || null;

    if (Object.keys(patch).length > 0) {
      // Only update metadata fields; never touch status so concurrent hire cannot be overwritten.
      await this.applications.update({ id, tenantId }, patch);
    }
    return this.getApplication(tenantId, id);
  }

  async hireApplication(tenantId: string, applicationId: string, dto: HireApplicationDto) {
    await this.billing.assertModuleEnabled(tenantId, 'ats');
    await this.billing.assertModuleEnabled(tenantId, 'hrms');

    return this.dataSource.transaction(async (manager) => {
      const appRepo = manager.getRepository(Application);
      const jobRepo = manager.getRepository(Job);
      const employeeRepo = manager.getRepository(Employee);

      const application = await appRepo.findOne({ where: { id: applicationId, tenantId } });
      if (!application) throw new NotFoundException('Application not found');
      if (application.status === ApplicationStatus.HIRED) {
        throw new BadRequestException('Application is already hired');
      }

      const job = await jobRepo.findOne({ where: { id: application.jobId, tenantId } });
      if (!job) throw new NotFoundException('Job not found');

      const existingEmployee = await employeeRepo.findOne({ where: { tenantId, personId: application.personId } });
      if (existingEmployee) {
        throw new BadRequestException('This person is already an employee in this workspace');
      }

      const currentCount = await employeeRepo.count({ where: { tenantId } });
      await this.billing.assertSeatAvailable(tenantId, currentCount);

      const employee = await employeeRepo.save(employeeRepo.create({
        tenantId,
        personId: application.personId,
        employeeNumber: dto.employeeNumber ?? null,
        departmentId: dto.departmentId ?? null,
        title: dto.title ?? job.title,
        status: EmploymentStatus.ACTIVE,
        hireDate: dto.hireDate ?? null,
        baseSalary: dto.baseSalary ?? null,
      }));

      const hired = await appRepo.update(
        { id: applicationId, tenantId, status: Not(ApplicationStatus.HIRED) },
        { status: ApplicationStatus.HIRED },
      );
      if (!hired.affected) {
        throw new BadRequestException('Application is already hired');
      }
      application.status = ApplicationStatus.HIRED;

      return {
        message: 'Candidate hired and employee record created in People Ops.',
        application,
        employee,
      };
    });
  }
}
