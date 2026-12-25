import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
/**
 * JwtAuthGuard for the Humenex API.
 * Enforces request authentication/authorization constraints.
 */
export class JwtAuthGuard extends AuthGuard('jwt') {}
