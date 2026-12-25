import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsString, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import { CourseStatus } from '../../../common/enums';

/**
 * UpdateCourseDto input contract.
 * Validates incoming API payload fields.
 */
export class UpdateCourseDto {
  @ApiPropertyOptional({ minLength: 2, maxLength: 160 })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  title?: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  description?: string | null;

  @ApiPropertyOptional({ enum: CourseStatus })
  @ValidateIf((_, value) => value !== undefined)
  @IsIn(Object.values(CourseStatus))
  status?: CourseStatus;

  @ApiPropertyOptional({ minimum: 0 })
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  durationMinutes?: number;
}
