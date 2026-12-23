import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Job } from './entities/job.entity';
import { Application } from './entities/application.entity';
import { CreateJobDto } from './dto/create-job.dto';
import { CreateApplicationDto } from './dto/create-application.dto';
import { BillingService } from '../billing/billing.service';

@Injectable()
export class AtsService {
  constructor(
    @InjectRepository(Job) private readonly jobs: Repository<Job>,
    @InjectRepository(Application) private readonly applications: Repository<Application>,
    private readonly billing: BillingService,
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
}
