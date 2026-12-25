import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * CreateDepartmentDto input contract.
 * Validates incoming API payload fields.
 */
export class CreateDepartmentDto {
  @IsString() @MinLength(1) @MaxLength(120)
  name!: string;

  @IsOptional() @IsString() @MaxLength(255)
  description?: string;
}
