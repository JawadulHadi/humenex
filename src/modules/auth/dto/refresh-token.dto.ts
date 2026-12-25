import { IsOptional, IsString } from 'class-validator';
/**
 * RefreshTokenDto input contract.
 * Validates incoming API payload fields.
 */
export class RefreshTokenDto {
  @IsOptional()
  @IsString()
  refreshToken?: string;
}
