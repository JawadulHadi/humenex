import { IsEmail, IsString } from 'class-validator';

/**
 * LoginDto input contract.
 * Validates incoming API payload fields.
 */
export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  password!: string;
}
