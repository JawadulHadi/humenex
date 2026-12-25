import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { JobStatus } from '../../../common/enums';

export class UpdateJobDto {
  @IsOptional()
  @IsString()
  @MaxLength(160)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  department?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  location?: string;

  @IsOptional()
  @IsIn(Object.values(JobStatus))
  status?: JobStatus;

  @IsOptional()
  @IsString()
  description?: string;
}
