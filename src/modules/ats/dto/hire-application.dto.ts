import { IsDateString, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

/**
 * HireApplicationDto input contract.
 * Validates incoming API payload fields.
 */
export class HireApplicationDto {
  @IsOptional() @IsString() @MaxLength(60)
  employeeNumber?: string;

  @IsOptional() @IsUUID()
  departmentId?: string;

  @IsOptional() @IsString() @MaxLength(120)
  title?: string;

  @IsOptional() @IsDateString()
  hireDate?: string;

  @IsOptional() @IsString()
  baseSalary?: string;
}
