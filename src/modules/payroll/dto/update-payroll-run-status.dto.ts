import { IsIn } from 'class-validator';
import { PayrollRunStatus } from '../../../common/enums';

export class UpdatePayrollRunStatusDto {
  @IsIn(Object.values(PayrollRunStatus))
  status!: PayrollRunStatus;
}
