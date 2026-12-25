import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { Enrollment } from './entities/enrollment.entity';
import { CreateCourseDto } from './dto/create-course.dto';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { ImportCoursesDto } from './dto/import-courses.dto';
import { BillingService } from '../billing/billing.service';
import { CourseStatus, EnrollmentStatus } from '../../common/enums';

@Injectable()
/**
 * LmsService for the Humenex API.
 * Contains tenant-scoped business rules and data access.
 */
export class LmsService {
  constructor(
    @InjectRepository(Course) private readonly courses: Repository<Course>,
    @InjectRepository(Enrollment) private readonly enrollments: Repository<Enrollment>,
    private readonly billing: BillingService,
  ) {}

  async createCourse(tenantId: string, dto: CreateCourseDto) {
    await this.billing.assertModuleEnabled(tenantId, 'lms');
    return this.courses.save(this.courses.create({
      tenantId,
      title: dto.title,
      description: dto.description ?? null,
      status: dto.status,
      durationMinutes: dto.durationMinutes ?? 0,
    }));
  }

  listCourses(tenantId: string) {
    return this.courses.find({ where: { tenantId }, order: { createdAt: 'DESC' } });
  }

  async getCourse(tenantId: string, id: string) {
    const course = await this.courses.findOne({ where: { id, tenantId } });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async updateCourse(tenantId: string, id: string, dto: UpdateCourseDto) {
    await this.billing.assertModuleEnabled(tenantId, 'lms');
    await this.getCourse(tenantId, id);

    const patch: Partial<Course> = {};
    if (dto.title !== undefined) patch.title = dto.title;
    if (dto.description !== undefined) patch.description = dto.description || null;
    if (dto.status !== undefined) patch.status = dto.status;
    if (dto.durationMinutes !== undefined) patch.durationMinutes = dto.durationMinutes;

    if (Object.keys(patch).length > 0) {
      await this.courses.update({ id, tenantId }, patch);
    }
    return this.getCourse(tenantId, id);
  }

  private sampleCoursesCatalog() {
    return [
      { title: 'Software Engineering Foundations', description: 'SDLC, requirements, version control, and engineering basics for new developers.', status: CourseStatus.PUBLISHED, durationMinutes: 90 },
      { title: 'Git & GitHub Workflow', description: 'Branching, pull requests, code reviews, and collaboration best practices.', status: CourseStatus.PUBLISHED, durationMinutes: 75 },
      { title: 'TypeScript for Backend Developers', description: 'Types, interfaces, generics, and safe API development patterns in TypeScript.', status: CourseStatus.PUBLISHED, durationMinutes: 120 },
      { title: 'NestJS API Fundamentals', description: 'Modules, controllers, services, DTO validation, and guards in NestJS.', status: CourseStatus.PUBLISHED, durationMinutes: 150 },
      { title: 'SQL & PostgreSQL Basics', description: 'Relational modeling, SQL queries, indexes, and PostgreSQL fundamentals.', status: CourseStatus.PUBLISHED, durationMinutes: 120 },
      { title: 'REST API Design', description: 'Resource modeling, HTTP semantics, pagination, and error handling.', status: CourseStatus.PUBLISHED, durationMinutes: 90 },
      { title: 'Testing Fundamentals', description: 'Unit/integration testing principles, test cases, and CI confidence.', status: CourseStatus.PUBLISHED, durationMinutes: 90 },
      { title: 'Basic Engineering Mathematics', description: 'Core math for engineers: units, algebra, functions, and problem solving.', status: CourseStatus.PUBLISHED, durationMinutes: 120 },
      { title: 'Engineering Drawing & Documentation Basics', description: 'Reading technical drawings, specs, and clear engineering documentation.', status: CourseStatus.PUBLISHED, durationMinutes: 90 },
      { title: 'Workplace Communication', description: 'Professional communication, feedback, and collaboration skills.', status: CourseStatus.PUBLISHED, durationMinutes: 60 },
      { title: 'Time Management & Productivity', description: 'Prioritization, planning, and sustainable productivity habits.', status: CourseStatus.PUBLISHED, durationMinutes: 45 },
      { title: 'Information Security Awareness', description: 'Passwords, phishing, data handling, and secure workplace practices.', status: CourseStatus.PUBLISHED, durationMinutes: 45 },
    ];
  }

  async seedSampleCourses(tenantId: string) {
    await this.billing.assertModuleEnabled(tenantId, 'lms');
    const existing = await this.courses.find({ where: { tenantId } });
    const existingTitles = new Set(existing.map((c) => c.title.trim().toLowerCase()));
    const toCreate = this.sampleCoursesCatalog().filter((c) => !existingTitles.has(c.title.trim().toLowerCase()));
    const created = toCreate.length
      ? await this.courses.save(toCreate.map((c) => this.courses.create({ tenantId, ...c, description: c.description ?? null })))
      : [];
    return { createdCount: created.length, skippedCount: this.sampleCoursesCatalog().length - toCreate.length, courses: created };
  }

  async importCourses(tenantId: string, dto: ImportCoursesDto) {
    await this.billing.assertModuleEnabled(tenantId, 'lms');
    const existing = await this.courses.find({ where: { tenantId } });
    const existingTitles = new Set(existing.map((c) => c.title.trim().toLowerCase()));

    const created: Course[] = [];
    let skippedCount = 0;
    for (const item of dto.courses) {
      const key = item.title.trim().toLowerCase();
      if (existingTitles.has(key)) {
        skippedCount += 1;
        continue;
      }
      existingTitles.add(key);
      created.push(this.courses.create({
        tenantId,
        title: item.title.trim(),
        description: item.description?.trim() || null,
        status: item.status ?? CourseStatus.DRAFT,
        durationMinutes: item.durationMinutes ?? 0,
      }));
    }

    const saved = created.length ? await this.courses.save(created) : [];
    return { createdCount: saved.length, skippedCount, courses: saved };
  }

  async getEnrollment(tenantId: string, id: string) {
    const enrollment = await this.enrollments.findOne({ where: { id, tenantId } });
    if (!enrollment) throw new NotFoundException('Enrollment not found');
    return enrollment;
  }

  async enroll(tenantId: string, dto: CreateEnrollmentDto) {
    await this.billing.assertModuleEnabled(tenantId, 'lms');
    await this.getCourse(tenantId, dto.courseId);
    return this.enrollments.save(this.enrollments.create({ tenantId, ...dto }));
  }

  listEnrollments(tenantId: string, filters?: { courseId?: string; personId?: string }) {
    return this.enrollments.find({
      where: {
        tenantId,
        ...(filters?.courseId ? { courseId: filters.courseId } : {}),
        ...(filters?.personId ? { personId: filters.personId } : {}),
      },
      order: { createdAt: 'DESC' },
    });
  }

  async updateEnrollment(tenantId: string, id: string, patch: { status?: EnrollmentStatus; progressPercent?: number }) {
    await this.billing.assertModuleEnabled(tenantId, 'lms');
    const enrollment = await this.enrollments.findOne({ where: { id, tenantId } });
    if (!enrollment) throw new NotFoundException('Enrollment not found');
    if (patch.status) enrollment.status = patch.status;
    if (typeof patch.progressPercent === 'number') enrollment.progressPercent = patch.progressPercent;
    if (enrollment.progressPercent >= 100) {
      enrollment.progressPercent = 100;
      enrollment.status = EnrollmentStatus.COMPLETED;
    }
    return this.enrollments.save(enrollment);
  }
}
