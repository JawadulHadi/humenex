import { Body, Controller, Get, Post, Req, Res, UnauthorizedException, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

const COOKIE_NAME = 'humenex_refresh_token';

function cookieOptions(days: number) {
  const secure = process.env.NODE_ENV === 'production' || process.env.COOKIE_SECURE === 'true';
  const sameSite = (process.env.COOKIE_SAMESITE as 'lax' | 'strict' | 'none' | undefined) ?? 'lax';
  return {
    httpOnly: true,
    secure: sameSite === 'none' ? true : secure,
    sameSite,
    path: '/api/auth',
    maxAge: days * 24 * 60 * 60 * 1000,
  };
}

@Controller('auth')
/**
 * AuthController for the Humenex API.
 * Exposes tenant-scoped HTTP endpoints with validation and auth guards.
 */
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.register(dto);
    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions(this.auth.refreshDays()));
    const { refreshToken: _rt, ...body } = result;
    return body;
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto);
    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions(this.auth.refreshDays()));
    const { refreshToken: _rt, ...body } = result;
    return body;
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = dto.refreshToken || (req.cookies?.[COOKIE_NAME] as string);
    if (!token) {
      throw new UnauthorizedException('Refresh token required');
    }
    const result = await this.auth.refresh(token);
    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions(this.auth.refreshDays()));
    const { refreshToken: _rt, ...body } = result;
    return body;
  }

  @Post('logout')
  async logout(@Body() dto: RefreshTokenDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = dto.refreshToken || (req.cookies?.[COOKIE_NAME] as string);
    if (token) {
      await this.auth.logout(token);
    }
    res.clearCookie(COOKIE_NAME, { path: '/api/auth' });
    return { success: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.auth.getMe(user.userId);
  }
}
