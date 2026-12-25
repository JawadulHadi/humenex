import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength, MinLength, ValidateIf } from 'class-validator';
import { JobStatus } from '../../../common/enums';

/**
 * UpdateJobDto input contract.
 * Validates incoming API payload fields.
 */
export class UpdateJobDto {
  @ApiPropertyOptional({ minLength: 2, maxLength: 160 })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  title?: string;

  @ApiPropertyOptional({ maxLength: 120 })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(120)
  department?: string;

  @ApiPropertyOptional({ maxLength: 120 })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(120)
  location?: string;

  @ApiPropertyOptional({ enum: JobStatus })
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(Object.values(JobStatus))
  status?: JobStatus;

  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  description?: string;
}
