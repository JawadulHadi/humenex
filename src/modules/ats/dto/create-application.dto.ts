import { IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { ApplicationStatus } from '../../../common/enums';

/**
 * CreateApplicationDto input contract.
 * Validates incoming API payload fields.
 */
export class CreateApplicationDto {
  @IsUUID()
  jobId!: string;

  @IsUUID()
  personId!: string;

  @IsOptional() @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;

  @IsOptional() @IsString() @MaxLength(255)
  source?: string;

  @IsOptional() @IsString()
  notes?: string;
}
