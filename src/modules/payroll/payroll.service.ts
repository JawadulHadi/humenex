import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { SalaryStructure } from './entities/salary-structure.entity';
import { PayrollRun } from './entities/payroll-run.entity';
import { Payslip } from './entities/payslip.entity';
import { UpsertSalaryStructureDto } from './dto/upsert-salary-structure.dto';
import { CreatePayrollRunDto } from './dto/create-payroll-run.dto';
import { BillingService } from '../billing/billing.service';
import { PayrollRunStatus } from '../../common/enums';

function toCents(value: string | number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) throw new BadRequestException('Invalid money value');
  return Math.round(n * 100);
}
function fromCents(cents: number): string {
  return (cents / 100).toFixed(2);
}

@Injectable()
/**
 * PayrollService for the Humenex API.
 * Contains tenant-scoped business rules and data access.
 */
export class PayrollService {
  constructor(
    @InjectRepository(SalaryStructure) private readonly structures: Repository<SalaryStructure>,
    @InjectRepository(PayrollRun) private readonly runs: Repository<PayrollRun>,
    @InjectRepository(Payslip) private readonly payslips: Repository<Payslip>,
    private readonly billing: BillingService,
    private readonly dataSource: DataSource,
  ) {}

  async upsertSalaryStructure(tenantId: string, dto: UpsertSalaryStructureDto) {
    await this.billing.assertModuleEnabled(tenantId, 'payroll');
    const existing = await this.structures.findOne({ where: { tenantId, employeeId: dto.employeeId } });
    if (existing) {
      existing.baseSalary = dto.baseSalary;
      existing.allowances = dto.allowances ?? existing.allowances;
      existing.deductions = dto.deductions ?? existing.deductions;
      existing.currency = dto.currency ?? existing.currency;
      return this.structures.save(existing);
    }
    return this.structures.save(this.structures.create({
      tenantId,
      employeeId: dto.employeeId,
      baseSalary: dto.baseSalary,
      allowances: dto.allowances ?? '0',
      deductions: dto.deductions ?? '0',
      currency: dto.currency ?? 'USD',
    }));
  }

  listSalaryStructures(tenantId: string) {
    return this.structures.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }

  async createRun(tenantId: string, dto: CreatePayrollRunDto) {
    await this.billing.assertModuleEnabled(tenantId, 'payroll');

    try {
      return await this.dataSource.transaction(async (manager) => {
        const runRepo = manager.getRepository(PayrollRun);
        const structRepo = manager.getRepository(SalaryStructure);
        const payslipRepo = manager.getRepository(Payslip);

        const existing = await runRepo.findOne({ where: { tenantId, period: dto.period } });
        if (existing) throw new BadRequestException(`Payroll run for ${dto.period} already exists`);

        const run = await runRepo.save(runRepo.create({
          tenantId,
          period: dto.period,
          status: PayrollRunStatus.DRAFT,
          processedAt: null,
        }));

        const structures = await structRepo.find({ where: { tenantId } });
        const slips = structures.map((s) => {
          const base = toCents(s.baseSalary);
          const allowances = toCents(s.allowances);
          const deductions = toCents(s.deductions);
          const gross = base + allowances;
          const net = gross - deductions;
          return payslipRepo.create({
            tenantId,
            payrollRunId: run.id,
            employeeId: s.employeeId,
            grossPay: fromCents(gross),
            totalDeductions: fromCents(deductions),
            netPay: fromCents(net),
            currency: s.currency,
          });
        });

        if (slips.length > 0) {
          await payslipRepo.save(slips);
          run.status = PayrollRunStatus.PROCESSED;
          run.processedAt = new Date();
          await runRepo.save(run);
        }

        const savedSlips = await payslipRepo.find({ where: { tenantId, payrollRunId: run.id } });
        return { ...run, payslips: savedSlips };
      });
    } catch (err: any) {
      if (err?.code === '23505') {
        throw new BadRequestException(`Payroll run for ${dto.period} already exists`);
      }
      throw err;
    }
  }

  listRuns(tenantId: string) {
    return this.runs.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }

  private summarizePayslips(slips: Payslip[]) {
    const total = (key: 'grossPay' | 'totalDeductions' | 'netPay') =>
      slips.reduce((sum, s) => sum + Math.round(Number(s[key] || 0) * 100), 0) / 100;
    return {
      payslipCount: slips.length,
      grossTotal: total('grossPay').toFixed(2),
      deductionsTotal: total('totalDeductions').toFixed(2),
      netTotal: total('netPay').toFixed(2),
      currency: slips[0]?.currency ?? 'USD',
    };
  }

  async getRun(tenantId: string, id: string) {
    await this.billing.assertModuleEnabled(tenantId, 'payroll');
    const run = await this.runs.findOne({ where: { id, tenantId } });
    if (!run) throw new NotFoundException('Payroll run not found');
    const slips = await this.payslips.find({ where: { tenantId, payrollRunId: id } });
    return { ...run, payslips: slips, summary: this.summarizePayslips(slips) };
  }

  async updateRunStatus(tenantId: string, id: string, status: PayrollRunStatus) {
    await this.billing.assertModuleEnabled(tenantId, 'payroll');
    const run = await this.runs.findOne({ where: { id, tenantId } });
    if (!run) throw new NotFoundException('Payroll run not found');

    const allowed: Record<PayrollRunStatus, PayrollRunStatus[]> = {
      [PayrollRunStatus.DRAFT]: [PayrollRunStatus.PROCESSED],
      [PayrollRunStatus.PROCESSED]: [PayrollRunStatus.PAID],
      [PayrollRunStatus.PAID]: [],
    };

    if (!allowed[run.status].includes(status)) {
      throw new BadRequestException(`Cannot transition payroll run from ${run.status} to ${status}`);
    }

    run.status = status;
    if (status === PayrollRunStatus.PROCESSED) run.processedAt = run.processedAt ?? new Date();
    if (status === PayrollRunStatus.PAID) run.processedAt = run.processedAt ?? new Date();
    return this.runs.save(run);
  }

  async listPayslips(tenantId: string, runId?: string) {
    return this.payslips.find({
      where: { tenantId, ...(runId ? { payrollRunId: runId } : {}) },
      order: { createdAt: 'DESC' },
    });
  }

  async getPayslip(tenantId: string, id: string) {
    await this.billing.assertModuleEnabled(tenantId, 'payroll');
    const slip = await this.payslips.findOne({ where: { id, tenantId } });
    if (!slip) throw new NotFoundException('Payslip not found');
    return slip;
  }
}
