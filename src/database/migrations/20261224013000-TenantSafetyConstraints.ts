import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * TenantSafetyConstraints20261224013000 for the Humenex API.
 * Handles tenant-scoped business logic within the modular monolith.
 */
export class TenantSafetyConstraints20261224013000 implements MigrationInterface {
  name = 'TenantSafetyConstraints20261224013000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Idempotency / integrity
    await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_payroll_runs_tenant_period" ON "payroll_runs" ("tenantId", "period")`);
    await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_salary_structures_tenant_employee" ON "salary_structures" ("tenantId", "employeeId")`);
    await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_subscriptions_tenantId" ON "subscriptions" ("tenantId")`);
    await queryRunner.query(`CREATE UNIQUE INDEX IF NOT EXISTS "UQ_employees_tenant_person" ON "employees" ("tenantId", "personId")`);

    // Tenant ownership FKs for core relations
    await queryRunner.query(`ALTER TABLE "people" ADD CONSTRAINT "FK_people_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "departments" ADD CONSTRAINT "FK_departments_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "FK_employees_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "FK_employees_person" FOREIGN KEY ("personId") REFERENCES "people"("id") ON DELETE RESTRICT`);
    await queryRunner.query(`ALTER TABLE "employees" ADD CONSTRAINT "FK_employees_department" FOREIGN KEY ("departmentId") REFERENCES "departments"("id") ON DELETE SET NULL`);
    await queryRunner.query(`ALTER TABLE "leave_requests" ADD CONSTRAINT "FK_leave_requests_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "leave_requests" ADD CONSTRAINT "FK_leave_requests_employee" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "jobs" ADD CONSTRAINT "FK_jobs_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "applications" ADD CONSTRAINT "FK_applications_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "applications" ADD CONSTRAINT "FK_applications_job" FOREIGN KEY ("jobId") REFERENCES "jobs"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "applications" ADD CONSTRAINT "FK_applications_person" FOREIGN KEY ("personId") REFERENCES "people"("id") ON DELETE RESTRICT`);
    await queryRunner.query(`ALTER TABLE "courses" ADD CONSTRAINT "FK_courses_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "enrollments" ADD CONSTRAINT "FK_enrollments_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "enrollments" ADD CONSTRAINT "FK_enrollments_course" FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "enrollments" ADD CONSTRAINT "FK_enrollments_person" FOREIGN KEY ("personId") REFERENCES "people"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "salary_structures" ADD CONSTRAINT "FK_salary_structures_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "salary_structures" ADD CONSTRAINT "FK_salary_structures_employee" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "payroll_runs" ADD CONSTRAINT "FK_payroll_runs_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "payslips" ADD CONSTRAINT "FK_payslips_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "payslips" ADD CONSTRAINT "FK_payslips_run" FOREIGN KEY ("payrollRunId") REFERENCES "payroll_runs"("id") ON DELETE CASCADE`);
    await queryRunner.query(`ALTER TABLE "payslips" ADD CONSTRAINT "FK_payslips_employee" FOREIGN KEY ("employeeId") REFERENCES "employees"("id") ON DELETE CASCADE`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "payslips" DROP CONSTRAINT "FK_payslips_employee"`);
    await queryRunner.query(`ALTER TABLE "payslips" DROP CONSTRAINT "FK_payslips_run"`);
    await queryRunner.query(`ALTER TABLE "payslips" DROP CONSTRAINT "FK_payslips_tenant"`);
    await queryRunner.query(`ALTER TABLE "payroll_runs" DROP CONSTRAINT "FK_payroll_runs_tenant"`);
    await queryRunner.query(`ALTER TABLE "salary_structures" DROP CONSTRAINT "FK_salary_structures_employee"`);
    await queryRunner.query(`ALTER TABLE "salary_structures" DROP CONSTRAINT "FK_salary_structures_tenant"`);
    await queryRunner.query(`ALTER TABLE "enrollments" DROP CONSTRAINT "FK_enrollments_person"`);
    await queryRunner.query(`ALTER TABLE "enrollments" DROP CONSTRAINT "FK_enrollments_course"`);
    await queryRunner.query(`ALTER TABLE "enrollments" DROP CONSTRAINT "FK_enrollments_tenant"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP CONSTRAINT "FK_courses_tenant"`);
    await queryRunner.query(`ALTER TABLE "applications" DROP CONSTRAINT "FK_applications_person"`);
    await queryRunner.query(`ALTER TABLE "applications" DROP CONSTRAINT "FK_applications_job"`);
    await queryRunner.query(`ALTER TABLE "applications" DROP CONSTRAINT "FK_applications_tenant"`);
    await queryRunner.query(`ALTER TABLE "jobs" DROP CONSTRAINT "FK_jobs_tenant"`);
    await queryRunner.query(`ALTER TABLE "leave_requests" DROP CONSTRAINT "FK_leave_requests_employee"`);
    await queryRunner.query(`ALTER TABLE "leave_requests" DROP CONSTRAINT "FK_leave_requests_tenant"`);
    await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "FK_employees_department"`);
    await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "FK_employees_person"`);
    await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "FK_employees_tenant"`);
    await queryRunner.query(`ALTER TABLE "departments" DROP CONSTRAINT "FK_departments_tenant"`);
    await queryRunner.query(`ALTER TABLE "people" DROP CONSTRAINT "FK_people_tenant"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."UQ_employees_tenant_person"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."UQ_subscriptions_tenantId"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."UQ_salary_structures_tenant_employee"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "public"."UQ_payroll_runs_tenant_period"`);
  }
}
