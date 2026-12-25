import { IsDateString, IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { EmploymentStatus } from '../../../common/enums';

/**
 * CreateEmployeeDto input contract.
 * Validates incoming API payload fields.
 */
export class CreateEmployeeDto {
  @IsUUID()
  personId!: string;

  @IsOptional() @IsString() @MaxLength(60)
  employeeNumber?: string;

  @IsOptional() @IsUUID()
  departmentId?: string;

  @IsOptional() @IsString() @MaxLength(120)
  title?: string;

  @IsOptional() @IsEnum(EmploymentStatus)
  status?: EmploymentStatus;

  @IsOptional() @IsDateString()
  hireDate?: string;

  @IsOptional() @IsString()
  baseSalary?: string;
}
