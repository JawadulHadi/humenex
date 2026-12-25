import { IsIn } from 'class-validator';
import { JobStatus } from '../../../common/enums';

/**
 * UpdateJobStatusDto input contract.
 * Validates incoming API payload fields.
 */
export class UpdateJobStatusDto {
  @IsIn(Object.values(JobStatus))
  status!: JobStatus;
}
