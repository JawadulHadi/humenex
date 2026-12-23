import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job } from './entities/job.entity';
import { Application } from './entities/application.entity';
import { CreateJobDto } from './dto/create-job.dto';
import { CreateApplicationDto } from './dto/create-application.dto';
import { BillingService } from '../billing/billing.service';
import { HrmsService } from '../hrms/hrms.service';
import { PeopleService } from '../people/people.service';
import { ApplicationStatus } from '../../common/enums';
import { HireApplicationDto } from './dto/hire-application.dto';

@Injectable()
export class AtsService {
  constructor(
    @InjectRepository(Job) private readonly jobs: Repository<Job>,
    @InjectRepository(Application) private readonly applications: Repository<Application>,
    private readonly billing: BillingService,
    private readonly hrms: HrmsService,
    private readonly people: PeopleService,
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

  async hireApplication(tenantId: string, applicationId: string, dto: HireApplicationDto) {
    await this.billing.assertModuleEnabled(tenantId, 'ats');
    await this.billing.assertModuleEnabled(tenantId, 'hrms');

    const application = await this.getApplication(tenantId, applicationId);
    if (application.status === ApplicationStatus.HIRED) {
      throw new BadRequestException('Application is already hired');
    }

    const job = await this.getJob(tenantId, application.jobId);

    const employee = await this.hrms.createEmployee(tenantId, {
      personId: application.personId,
      employeeNumber: dto.employeeNumber,
      departmentId: dto.departmentId,
      title: dto.title ?? job.title,
      hireDate: dto.hireDate,
      baseSalary: dto.baseSalary,
    });

    application.status = ApplicationStatus.HIRED;
    await this.applications.save(application);

    return {
      message: 'Candidate hired and employee record created in People Ops.',
      application,
      employee,
    };
  }
}
