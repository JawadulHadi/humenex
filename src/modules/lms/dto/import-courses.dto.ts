import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsIn, IsInt, IsOptional, IsString, MaxLength, Min, MinLength, ValidateNested } from 'class-validator';
import { CourseStatus } from '../../../common/enums';

/**
 * ImportCourseItemDto input contract.
 * Validates incoming API payload fields.
 */
export class ImportCourseItemDto {
  @ApiProperty({ minLength: 2, maxLength: 160 })
  @IsString()
  @MinLength(2)
  @MaxLength(160)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: CourseStatus })
  @IsOptional()
  @IsIn(Object.values(CourseStatus))
  status?: CourseStatus;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  durationMinutes?: number;
}

export class ImportCoursesDto {
  @ApiProperty({ type: [ImportCourseItemDto] })
  @IsArray()
  @ArrayMaxSize(200)
  @ValidateNested({ each: true })
  @Type(() => ImportCourseItemDto)
  courses!: ImportCourseItemDto[];
}
