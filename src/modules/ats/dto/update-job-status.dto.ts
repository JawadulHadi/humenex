import { IsIn } from 'class-validator';
import { JobStatus } from '../../../common/enums';

export class UpdateJobStatusDto {
  @IsIn(Object.values(JobStatus))
  status!: JobStatus;
}
