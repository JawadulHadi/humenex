import { IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * UpdateDepartmentDto input contract.
 * Validates incoming API payload fields.
 */
export class UpdateDepartmentDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}
