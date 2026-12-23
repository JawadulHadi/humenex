import { IsEnum } from 'class-validator';
import { PlanCode } from '../../../common/enums';

export class ChangePlanDto {
  @IsEnum(PlanCode)
  planCode!: PlanCode;
}
