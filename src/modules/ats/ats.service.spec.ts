import { BadRequestException } from '@nestjs/common';
import { AtsService } from './ats.service';
import { ApplicationStatus, JobStatus } from '../../common/enums';

describe('AtsService (unit)', () => {
  function make() {
    const jobs = { findOne: jest.fn(), update: jest.fn(), save: jest.fn(), create: jest.fn(), find: jest.fn() };
    const applications = { findOne: jest.fn(), update: jest.fn(), save: jest.fn(), create: jest.fn(), find: jest.fn(), count: jest.fn() };
    const billing = { assertModuleEnabled: jest.fn().mockResolvedValue(undefined), assertSeatAvailable: jest.fn().mockResolvedValue(undefined) };
    const people = { findById: jest.fn() };
    const dataSource = { transaction: jest.fn() };
    const service = new AtsService(jobs as any, applications as any, billing as any, people as any, dataSource as any);
    return { service, jobs, applications, billing };
  }

  it('updates job with only provided fields (atomic patch)', async () => {
    const { service, jobs } = make();
    jobs.findOne.mockResolvedValue({ id: 'j1', tenantId: 't1', title: 'Old', status: JobStatus.OPEN, department: null, location: null, description: null });
    jobs.update.mockResolvedValue({ affected: 1 });

    await service.updateJob('t1', 'j1', { title: 'New' } as any);

    expect(jobs.update).toHaveBeenCalledWith({ id: 'j1', tenantId: 't1' }, { title: 'New' });
  });

  it('rejects moving hired application backward', async () => {
    const { service, applications } = make();
    applications.findOne.mockResolvedValue({ id: 'a1', tenantId: 't1', status: ApplicationStatus.HIRED });

    await expect(
      service.updateApplicationStatus('t1', 'a1', ApplicationStatus.SCREENING),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('does not overwrite status when updating application metadata', async () => {
    const { service, applications } = make();
    applications.findOne.mockResolvedValue({ id: 'a1', tenantId: 't1', status: ApplicationStatus.SCREENING, source: 'x', notes: null });
    applications.update.mockResolvedValue({ affected: 1 });

    await service.updateApplication('t1', 'a1', { notes: 'hello' } as any);

    expect(applications.update).toHaveBeenCalledWith({ id: 'a1', tenantId: 't1' }, { notes: 'hello' });
  });
});
