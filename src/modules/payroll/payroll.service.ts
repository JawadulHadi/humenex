import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SalaryStructure } from './entities/salary-structure.entity';
import { PayrollRun } from './entities/payroll-run.entity';
import { Payslip } from './entities/payslip.entity';
import { UpsertSalaryStructureDto } from './dto/upsert-salary-structure.dto';
import { CreatePayrollRunDto } from './dto/create-payroll-run.dto';
import { BillingService } from '../billing/billing.service';
import { PayrollRunStatus } from '../../common/enums';

@Injectable()
export class PayrollService {
  constructor(
    @InjectRepository(SalaryStructure) private readonly structures: Repository<SalaryStructure>,
    @InjectRepository(PayrollRun) private readonly runs: Repository<PayrollRun>,
    @InjectRepository(Payslip) private readonly payslips: Repository<Payslip>,
    private readonly billing: BillingService,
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
    const existing = await this.runs.findOne({ where: { tenantId, period: dto.period } });
    if (existing) throw new BadRequestException(`Payroll run for ${dto.period} already exists`);

    const run = await this.runs.save(this.runs.create({
      tenantId,
      period: dto.period,
      status: PayrollRunStatus.DRAFT,
      processedAt: null,
    }));

    const structures = await this.structures.find({ where: { tenantId } });
    const slips = structures.map((s) => {
      const base = Number(s.baseSalary);
      const allowances = Number(s.allowances);
      const deductions = Number(s.deductions);
      const gross = base + allowances;
      const net = gross - deductions;
      return this.payslips.create({
        tenantId,
        payrollRunId: run.id,
        employeeId: s.employeeId,
        grossPay: gross.toFixed(2),
        totalDeductions: deductions.toFixed(2),
        netPay: net.toFixed(2),
        currency: s.currency,
      });
    });

    if (slips.length > 0) {
      await this.payslips.save(slips);
      run.status = PayrollRunStatus.PROCESSED;
      run.processedAt = new Date();
      await this.runs.save(run);
    }

    return this.getRun(tenantId, run.id);
  }

  listRuns(tenantId: string) {
    return this.runs.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }

  async getRun(tenantId: string, id: string) {
    const run = await this.runs.findOne({ where: { id, tenantId } });
    if (!run) throw new NotFoundException('Payroll run not found');
    const slips = await this.payslips.find({ where: { tenantId, payrollRunId: id } });
    return { ...run, payslips: slips };
  }

  async listPayslips(tenantId: string, runId?: string) {
    return this.payslips.find({
      where: { tenantId, ...(runId ? { payrollRunId: runId } : {}) },
      order: { createdAt: 'DESC' },
    });
  }
}
