import { IsIn, IsOptional } from 'class-validator';
import { ApplicationStatus } from '../../../common/enums';

export class UpdateApplicationStatusDto {
  @IsIn(Object.values(ApplicationStatus))
  status!: ApplicationStatus;
}
