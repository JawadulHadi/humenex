import { IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { ApplicationStatus } from '../../../common/enums';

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
