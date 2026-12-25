import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from './entities/department.entity';
import { Employee } from './entities/employee.entity';
import { LeaveRequest } from './entities/leave-request.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import { BillingService } from '../billing/billing.service';

@Injectable()
/**
 * HrmsService for the Humenex API.
 * Contains tenant-scoped business rules and data access.
 */
export class HrmsService {
  constructor(
    @InjectRepository(Department) private readonly departments: Repository<Department>,
    @InjectRepository(Employee) private readonly employees: Repository<Employee>,
    @InjectRepository(LeaveRequest) private readonly leaves: Repository<LeaveRequest>,
    private readonly billing: BillingService,
  ) {}

  async createDepartment(tenantId: string, dto: CreateDepartmentDto) {
    await this.billing.assertModuleEnabled(tenantId, 'hrms');
    return this.departments.save(this.departments.create({ tenantId, ...dto, description: dto.description ?? null }));
  }

  listDepartments(tenantId: string) {
    return this.departments.find({ where: { tenantId }, order: { name: 'ASC' } });
  }

  async getDepartment(tenantId: string, id: string) {
    const department = await this.departments.findOne({ where: { id, tenantId } });
    if (!department) throw new NotFoundException('Department not found');
    return department;
  }

  async updateDepartment(tenantId: string, id: string, dto: UpdateDepartmentDto) {
    await this.billing.assertModuleEnabled(tenantId, 'hrms');
    const department = await this.getDepartment(tenantId, id);
    if (dto.name !== undefined) department.name = dto.name;
    if (dto.description !== undefined) department.description = dto.description || null;
    return this.departments.save(department);
  }

  async createEmployee(tenantId: string, dto: CreateEmployeeDto) {
    await this.billing.assertModuleEnabled(tenantId, 'hrms');
    const currentCount = await this.employees.count({ where: { tenantId } });
    await this.billing.assertSeatAvailable(tenantId, currentCount);
    return this.employees.save(this.employees.create({
      tenantId,
      personId: dto.personId,
      employeeNumber: dto.employeeNumber ?? null,
      departmentId: dto.departmentId ?? null,
      title: dto.title ?? null,
      status: dto.status,
      hireDate: dto.hireDate ?? null,
      baseSalary: dto.baseSalary ?? null,
    }));
  }

  listEmployees(tenantId: string) {
    return this.employees.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }

  async getEmployee(tenantId: string, id: string) {
    const emp = await this.employees.findOne({ where: { id, tenantId } });
    if (!emp) throw new NotFoundException('Employee not found');
    return emp;
  }

  async updateEmployee(tenantId: string, id: string, dto: UpdateEmployeeDto) {
    await this.billing.assertModuleEnabled(tenantId, 'hrms');
    const emp = await this.getEmployee(tenantId, id);
    if (dto.employeeNumber !== undefined) emp.employeeNumber = dto.employeeNumber || null;
    if (dto.departmentId !== undefined) emp.departmentId = dto.departmentId || null;
    if (dto.title !== undefined) emp.title = dto.title || null;
    if (dto.status !== undefined) emp.status = dto.status;
    if (dto.hireDate !== undefined) emp.hireDate = dto.hireDate || null;
    if (dto.baseSalary !== undefined) emp.baseSalary = dto.baseSalary || null;
    return this.employees.save(emp);
  }

  async createLeaveRequest(tenantId: string, dto: CreateLeaveRequestDto) {
    await this.billing.assertModuleEnabled(tenantId, 'hrms');
    await this.getEmployee(tenantId, dto.employeeId);
    return this.leaves.save(this.leaves.create({ tenantId, ...dto, reason: dto.reason ?? null, status: 'pending' }));
  }

  listLeaveRequests(tenantId: string, filters?: { employeeId?: string; status?: 'pending' | 'approved' | 'rejected' }) {
    return this.leaves.find({
      where: {
        tenantId,
        ...(filters?.employeeId ? { employeeId: filters.employeeId } : {}),
        ...(filters?.status ? { status: filters.status } : {}),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async getLeaveRequest(tenantId: string, id: string) {
    const leave = await this.leaves.findOne({ where: { id, tenantId } });
    if (!leave) throw new NotFoundException('Leave request not found');
    return leave;
  }

  async updateLeaveStatus(tenantId: string, id: string, status: 'pending' | 'approved' | 'rejected') {
    await this.billing.assertModuleEnabled(tenantId, 'hrms');
    const leave = await this.getLeaveRequest(tenantId, id);
    leave.status = status;
    return this.leaves.save(leave);
  }
}

