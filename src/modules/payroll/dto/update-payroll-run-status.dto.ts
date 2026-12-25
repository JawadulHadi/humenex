import { IsIn } from 'class-validator';
import { PayrollRunStatus } from '../../../common/enums';

/**
 * UpdatePayrollRunStatusDto input contract.
 * Validates incoming API payload fields.
 */
export class UpdatePayrollRunStatusDto {
  @IsIn(Object.values(PayrollRunStatus))
  status!: PayrollRunStatus;
}
