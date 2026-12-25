import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { EmploymentStatus } from '../../../common/enums';

/**
 * UpdateEmployeeDto input contract.
 * Validates incoming API payload fields.
 */
export class UpdateEmployeeDto {
  @IsOptional()
  @IsString()
  @MaxLength(60)
  employeeNumber?: string;

  @IsOptional()
  @IsString()
  departmentId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  title?: string;

  @IsOptional()
  @IsEnum(EmploymentStatus)
  status?: EmploymentStatus;

  @IsOptional()
  @IsString()
  hireDate?: string;

  @IsOptional()
  @IsString()
  baseSalary?: string;
}
