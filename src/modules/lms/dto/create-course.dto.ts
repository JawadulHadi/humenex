import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';
import { CourseStatus } from '../../../common/enums';

/**
 * CreateCourseDto input contract.
 * Validates incoming API payload fields.
 */
export class CreateCourseDto {
  @IsString() @MinLength(2) @MaxLength(160)
  title!: string;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsEnum(CourseStatus)
  status?: CourseStatus;

  @IsOptional() @IsInt() @Min(0)
  durationMinutes?: number;
}
