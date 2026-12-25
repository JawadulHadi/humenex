import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';
import { Enrollment } from './entities/enrollment.entity';
import { CreateCourseDto } from './dto/create-course.dto';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { BillingService } from '../billing/billing.service';
import { EnrollmentStatus } from '../../common/enums';

@Injectable()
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
    const course = await this.getCourse(tenantId, id);
    if (dto.title !== undefined) course.title = dto.title;
    if (dto.description !== undefined) course.description = dto.description || null;
    if (dto.status !== undefined) course.status = dto.status;
    if (dto.durationMinutes !== undefined) course.durationMinutes = dto.durationMinutes;
    return this.courses.save(course);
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
