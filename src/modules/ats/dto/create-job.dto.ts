import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { JobStatus } from '../../../common/enums';

/**
 * CreateJobDto input contract.
 * Validates incoming API payload fields.
 */
export class CreateJobDto {
  @IsString() @MinLength(2) @MaxLength(160)
  title!: string;

  @IsOptional() @IsString() @MaxLength(120)
  department?: string;

  @IsOptional() @IsString() @MaxLength(120)
  location?: string;

  @IsOptional() @IsEnum(JobStatus)
  status?: JobStatus;

  @IsOptional() @IsString()
  description?: string;
}
