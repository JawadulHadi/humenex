import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';
import { EnrollmentStatus } from '../../../common/enums';

export class UpdateEnrollmentDto {
  @IsOptional()
  @IsIn(Object.values(EnrollmentStatus))
  status?: EnrollmentStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  progressPercent?: number;
}
