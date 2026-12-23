import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class UpsertSalaryStructureDto {
  @IsUUID()
  employeeId!: string;

  @IsString()
  baseSalary!: string;

  @IsOptional() @IsString()
  allowances?: string;

  @IsOptional() @IsString()
  deductions?: string;

  @IsOptional() @IsString() @MaxLength(3)
  currency?: string;
}
