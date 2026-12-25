import { IsEnum } from 'class-validator';
import { PlanCode } from '../../../common/enums';

/**
 * ChangePlanDto input contract.
 * Validates incoming API payload fields.
 */
export class ChangePlanDto {
  @IsEnum(PlanCode)
  planCode!: PlanCode;
}
