import { IsDateString, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

/**
 * CreateLeaveRequestDto input contract.
 * Validates incoming API payload fields.
 */
export class CreateLeaveRequestDto {
  @IsUUID()
  employeeId!: string;

  @IsString() @MaxLength(40)
  type!: string;

  @IsDateString()
  startDate!: string;

  @IsDateString()
  endDate!: string;

  @IsOptional() @IsString() @MaxLength(500)
  reason?: string;
}
