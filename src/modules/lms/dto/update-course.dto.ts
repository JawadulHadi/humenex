import { IsIn, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { CourseStatus } from '../../../common/enums';

export class UpdateCourseDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsIn(Object.values(CourseStatus))
  status?: CourseStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  durationMinutes?: number;
}
