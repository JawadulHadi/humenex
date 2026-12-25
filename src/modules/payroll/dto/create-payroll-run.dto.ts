import { Matches } from 'class-validator';

/**
 * CreatePayrollRunDto input contract.
 * Validates incoming API payload fields.
 */
export class CreatePayrollRunDto {
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'period must be in YYYY-MM format' })
  period!: string;
}
