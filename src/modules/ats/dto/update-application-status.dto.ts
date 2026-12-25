import { IsIn, IsOptional } from 'class-validator';
import { ApplicationStatus } from '../../../common/enums';

/**
 * UpdateApplicationStatusDto input contract.
 * Validates incoming API payload fields.
 */
export class UpdateApplicationStatusDto {
  @IsIn(Object.values(ApplicationStatus))
  status!: ApplicationStatus;
}
