import { IsUUID } from 'class-validator';

/**
 * CreateEnrollmentDto input contract.
 * Validates incoming API payload fields.
 */
export class CreateEnrollmentDto {
  @IsUUID()
  courseId!: string;

  @IsUUID()
  personId!: string;
}
