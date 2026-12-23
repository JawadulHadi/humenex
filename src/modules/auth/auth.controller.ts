import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';

const COOKIE_NAME = 'humenex_refresh_token';

function cookieOptions() {
  const secure = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/api/auth',
    maxAge: Number(process.env.REFRESH_TOKEN_DAYS ?? 30) * 24 * 60 * 60 * 1000,
  };
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.register(dto);
    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions());
    return result;
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto);
    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions());
    return result;
  }

  @Post('refresh')
  async refresh(@Body() dto: RefreshTokenDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = dto.refreshToken || (req.cookies?.[COOKIE_NAME] as string);
    if (!token) { res.status(401); return { success: false, message: 'Refresh token required' }; }
    const result = await this.auth.refresh(token);
    res.cookie(COOKIE_NAME, result.refreshToken, cookieOptions());
    return result;
  }

  @Post('logout')
  async logout(@Body() dto: RefreshTokenDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = dto.refreshToken || (req.cookies?.[COOKIE_NAME] as string);
    if (!token) { res.clearCookie(COOKIE_NAME, { path: '/api/auth' }); return { success: true }; }
    const result = await this.auth.logout(token);
    res.clearCookie(COOKIE_NAME, { path: '/api/auth' });
    return result;
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.auth.getMe(user.userId);
  }
}
