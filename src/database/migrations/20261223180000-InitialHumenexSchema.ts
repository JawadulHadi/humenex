import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * InitialHumenexSchema20261223180000 for the Humenex API.
 * Handles tenant-scoped business logic within the modular monolith.
 */
export class InitialHumenexSchema20261223180000 implements MigrationInterface {
  name = 'InitialHumenexSchema20261223180000'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`CREATE TYPE "public"."tenants_status_enum" AS ENUM('active', 'suspended')`);
    await queryRunner.query(`CREATE TYPE "public"."tenants_plancode_enum" AS ENUM('free', 'starter', 'pro', 'enterprise')`);
    await queryRunner.query(`CREATE TYPE "public"."subscriptions_plancode_enum" AS ENUM('free', 'starter', 'pro', 'enterprise')`);
    await queryRunner.query(`CREATE TYPE "public"."subscriptions_status_enum" AS ENUM('trialing', 'active', 'past_due', 'canceled')`);
    await queryRunner.query(`CREATE TYPE "public"."users_role_enum" AS ENUM('owner', 'admin', 'hr', 'recruiter', 'manager', 'payroll', 'lnd', 'employee')`);
    await queryRunner.query(`CREATE TYPE "public"."employees_status_enum" AS ENUM('active', 'on_leave', 'terminated')`);
    await queryRunner.query(`CREATE TYPE "public"."jobs_status_enum" AS ENUM('draft', 'open', 'closed')`);
    await queryRunner.query(`CREATE TYPE "public"."applications_status_enum" AS ENUM('applied', 'screening', 'interview', 'offer', 'hired', 'rejected')`);
    await queryRunner.query(`CREATE TYPE "public"."courses_status_enum" AS ENUM('draft', 'published', 'archived')`);
    await queryRunner.query(`CREATE TYPE "public"."enrollments_status_enum" AS ENUM('enrolled', 'in_progress', 'completed', 'dropped')`);
    await queryRunner.query(`CREATE TYPE "public"."payroll_runs_status_enum" AS ENUM('draft', 'processed', 'paid')`);

    await queryRunner.query(`
      CREATE TABLE "tenants" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "name" character varying(160) NOT NULL,
        "slug" character varying(80) NOT NULL,
        "status" "public"."tenants_status_enum" NOT NULL DEFAULT 'active',
        "planCode" "public"."tenants_plancode_enum" NOT NULL DEFAULT 'free',
        "ownerEmail" character varying(160) NOT NULL,
        "seatLimit" integer NOT NULL DEFAULT 5,
        CONSTRAINT "PK_tenants_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_tenants_slug" UNIQUE ("slug")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "subscriptions" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "planCode" "public"."subscriptions_plancode_enum" NOT NULL DEFAULT 'free',
        "status" "public"."subscriptions_status_enum" NOT NULL DEFAULT 'active',
        "seats" integer NOT NULL DEFAULT 5,
        "currentPeriodStart" TIMESTAMPTZ,
        "currentPeriodEnd" TIMESTAMPTZ,
        "externalCustomerId" character varying(120),
        "externalSubscriptionId" character varying(120),
        CONSTRAINT "PK_subscriptions_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_subscriptions_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_subscriptions_tenantId" ON "subscriptions" ("tenantId")`);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "email" character varying(160) NOT NULL,
        "passwordHash" character varying(120) NOT NULL,
        "firstName" character varying(80) NOT NULL,
        "lastName" character varying(80) NOT NULL,
        "role" "public"."users_role_enum" NOT NULL DEFAULT 'employee',
        "isActive" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "FK_users_tenant" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_users_tenantId" ON "users" ("tenantId")`);

    await queryRunner.query(`
      CREATE TABLE "people" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "personType" character varying(30) NOT NULL DEFAULT 'candidate',
        "firstName" character varying(80) NOT NULL,
        "lastName" character varying(80) NOT NULL,
        "email" character varying(160) NOT NULL,
        "phone" character varying(40),
        CONSTRAINT "PK_people_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_people_tenantId" ON "people" ("tenantId")`);
    await queryRunner.query(`CREATE INDEX "IDX_people_email" ON "people" ("email")`);

    await queryRunner.query(`
      CREATE TABLE "departments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "name" character varying(120) NOT NULL,
        "description" character varying(255),
        CONSTRAINT "PK_departments_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_departments_tenantId" ON "departments" ("tenantId")`);

    await queryRunner.query(`
      CREATE TABLE "employees" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "personId" uuid NOT NULL,
        "employeeNumber" character varying(60),
        "departmentId" uuid,
        "title" character varying(120),
        "status" "public"."employees_status_enum" NOT NULL DEFAULT 'active',
        "hireDate" date,
        "baseSalary" numeric(12,2),
        CONSTRAINT "PK_employees_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_employees_tenantId" ON "employees" ("tenantId")`);
    await queryRunner.query(`CREATE INDEX "IDX_employees_personId" ON "employees" ("personId")`);

    await queryRunner.query(`
      CREATE TABLE "leave_requests" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "employeeId" uuid NOT NULL,
        "type" character varying(40) NOT NULL,
        "startDate" date NOT NULL,
        "endDate" date NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'pending',
        "reason" character varying(500),
        CONSTRAINT "PK_leave_requests_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_leave_requests_tenantId" ON "leave_requests" ("tenantId")`);
    await queryRunner.query(`CREATE INDEX "IDX_leave_requests_employeeId" ON "leave_requests" ("employeeId")`);

    await queryRunner.query(`
      CREATE TABLE "jobs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "title" character varying(160) NOT NULL,
        "department" character varying(120),
        "location" character varying(120),
        "status" "public"."jobs_status_enum" NOT NULL DEFAULT 'draft',
        "description" text,
        CONSTRAINT "PK_jobs_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_jobs_tenantId" ON "jobs" ("tenantId")`);

    await queryRunner.query(`
      CREATE TABLE "applications" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "jobId" uuid NOT NULL,
        "personId" uuid NOT NULL,
        "status" "public"."applications_status_enum" NOT NULL DEFAULT 'applied',
        "source" character varying(255),
        "notes" text,
        CONSTRAINT "PK_applications_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_applications_tenantId" ON "applications" ("tenantId")`);
    await queryRunner.query(`CREATE INDEX "IDX_applications_jobId" ON "applications" ("jobId")`);
    await queryRunner.query(`CREATE INDEX "IDX_applications_personId" ON "applications" ("personId")`);

    await queryRunner.query(`
      CREATE TABLE "courses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "title" character varying(160) NOT NULL,
        "description" text,
        "status" "public"."courses_status_enum" NOT NULL DEFAULT 'draft',
        "durationMinutes" integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_courses_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_courses_tenantId" ON "courses" ("tenantId")`);

    await queryRunner.query(`
      CREATE TABLE "enrollments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "courseId" uuid NOT NULL,
        "personId" uuid NOT NULL,
        "status" "public"."enrollments_status_enum" NOT NULL DEFAULT 'enrolled',
        "progressPercent" integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_enrollments_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_enrollments_tenantId" ON "enrollments" ("tenantId")`);
    await queryRunner.query(`CREATE INDEX "IDX_enrollments_courseId" ON "enrollments" ("courseId")`);
    await queryRunner.query(`CREATE INDEX "IDX_enrollments_personId" ON "enrollments" ("personId")`);

    await queryRunner.query(`
      CREATE TABLE "salary_structures" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "employeeId" uuid NOT NULL,
        "baseSalary" numeric(12,2) NOT NULL,
        "allowances" numeric(12,2) NOT NULL DEFAULT 0,
        "deductions" numeric(12,2) NOT NULL DEFAULT 0,
        "currency" character varying(3) NOT NULL DEFAULT 'USD',
        CONSTRAINT "PK_salary_structures_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_salary_structures_tenantId" ON "salary_structures" ("tenantId")`);
    await queryRunner.query(`CREATE INDEX "IDX_salary_structures_employeeId" ON "salary_structures" ("employeeId")`);

    await queryRunner.query(`
      CREATE TABLE "payroll_runs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "period" character varying(20) NOT NULL,
        "status" "public"."payroll_runs_status_enum" NOT NULL DEFAULT 'draft',
        "processedAt" TIMESTAMPTZ,
        CONSTRAINT "PK_payroll_runs_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_payroll_runs_tenantId" ON "payroll_runs" ("tenantId")`);

    await queryRunner.query(`
      CREATE TABLE "payslips" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "tenantId" uuid NOT NULL,
        "payrollRunId" uuid NOT NULL,
        "employeeId" uuid NOT NULL,
        "grossPay" numeric(12,2) NOT NULL,
        "totalDeductions" numeric(12,2) NOT NULL,
        "netPay" numeric(12,2) NOT NULL,
        "currency" character varying(3) NOT NULL DEFAULT 'USD',
        CONSTRAINT "PK_payslips_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`CREATE INDEX "IDX_payslips_tenantId" ON "payslips" ("tenantId")`);
    await queryRunner.query(`CREATE INDEX "IDX_payslips_payrollRunId" ON "payslips" ("payrollRunId")`);
    await queryRunner.query(`CREATE INDEX "IDX_payslips_employeeId" ON "payslips" ("employeeId")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "payslips"`);
    await queryRunner.query(`DROP TABLE "payroll_runs"`);
    await queryRunner.query(`DROP TABLE "salary_structures"`);
    await queryRunner.query(`DROP TABLE "enrollments"`);
    await queryRunner.query(`DROP TABLE "courses"`);
    await queryRunner.query(`DROP TABLE "applications"`);
    await queryRunner.query(`DROP TABLE "jobs"`);
    await queryRunner.query(`DROP TABLE "leave_requests"`);
    await queryRunner.query(`DROP TABLE "employees"`);
    await queryRunner.query(`DROP TABLE "departments"`);
    await queryRunner.query(`DROP TABLE "people"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "subscriptions"`);
    await queryRunner.query(`DROP TABLE "tenants"`);
    await queryRunner.query(`DROP TYPE "public"."payroll_runs_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."enrollments_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."courses_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."applications_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."jobs_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."employees_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
    await queryRunner.query(`DROP TYPE "public"."subscriptions_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."subscriptions_plancode_enum"`);
    await queryRunner.query(`DROP TYPE "public"."tenants_plancode_enum"`);
    await queryRunner.query(`DROP TYPE "public"."tenants_status_enum"`);
  }
}
