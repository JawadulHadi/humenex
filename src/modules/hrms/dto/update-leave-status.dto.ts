import { IsIn } from 'class-validator';

/**
 * UpdateLeaveStatusDto input contract.
 * Validates incoming API payload fields.
 */
export class UpdateLeaveStatusDto {
  @IsIn(['pending', 'approved', 'rejected'])
  status!: 'pending' | 'approved' | 'rejected';
}
