/**
 * Server-side BFF helpers for Humenex web.
 * Manages HttpOnly auth cookies, upstream API calls, and same-origin checks.
 */
import { NextRequest, NextResponse } from 'next/server';

export const ACCESS_COOKIE = 'humenex_access';
export const REFRESH_COOKIE = 'humenex_refresh';

const API_UPSTREAM = (process.env.API_UPSTREAM_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function assertSameOrigin(req: NextRequest): NextResponse | null {
  if (SAFE_METHODS.has(req.method.toUpperCase())) return null;

  const origin = req.headers.get('origin');
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  if (!origin || !host) {
    // Non-browser or misconfigured proxy request; reject unsafe cookie-authenticated mutations.
    return NextResponse.json({ message: 'Invalid request origin' }, { status: 403 });
  }

  let originHost = '';
  try {
    originHost = new URL(origin).host;
  } catch {
    return NextResponse.json({ message: 'Invalid request origin' }, { status: 403 });
  }

  // Allow same host (dev and prod behind same origin). If deployed behind a different public host,
  // X-Forwarded-Host should be configured by the platform/proxy.
  if (originHost !== host) {
    return NextResponse.json({ message: 'Cross-site request blocked' }, { status: 403 });
  }

  const fetchSite = req.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'same-site' && fetchSite !== 'none') {
    return NextResponse.json({ message: 'Cross-site request blocked' }, { status: 403 });
  }

  return null;
}

type CookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'lax' | 'strict' | 'none';
  path: string;
  maxAge?: number;
};

function isSecure() {
  return process.env.NODE_ENV === 'production';
}

function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: isSecure(),
    sameSite: 'lax',
    path: '/',
  };
}

export function setAuthCookies(res: NextResponse, accessToken: string, refreshToken?: string) {
  // Access token: short lived (match JWT_EXPIRES_IN default 15m)
  res.cookies.set(ACCESS_COOKIE, accessToken, { ...baseCookieOptions(), maxAge: 60 * 15 });
  if (refreshToken) {
    // Refresh token: 30 days by default
    res.cookies.set(REFRESH_COOKIE, refreshToken, { ...baseCookieOptions(), maxAge: 60 * 60 * 24 * 30 });
  }
}

export function clearAuthCookies(res: NextResponse) {
  res.cookies.set(ACCESS_COOKIE, '', { ...baseCookieOptions(), maxAge: 0 });
  res.cookies.set(REFRESH_COOKIE, '', { ...baseCookieOptions(), maxAge: 0 });
}

export function getAccessToken(req: NextRequest): string | undefined {
  return req.cookies.get(ACCESS_COOKIE)?.value;
}

export function getRefreshToken(req: NextRequest): string | undefined {
  return req.cookies.get(REFRESH_COOKIE)?.value;
}

export function upstreamUrl(path: string, search = ''): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${API_UPSTREAM}${clean}${search}`;
}

async function parseJsonSafe(res: Response) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function proxyToUpstream(req: NextRequest, path: string, init?: { method?: string; body?: string; accessToken?: string }) {
  const method = init?.method || req.method;
  const headers: Record<string, string> = {};
  const contentType = req.headers.get('content-type');
  if (contentType) headers['content-type'] = contentType;
  const accept = req.headers.get('accept');
  if (accept) headers['accept'] = accept;

  const token = init?.accessToken ?? getAccessToken(req);
  if (token) headers['authorization'] = `Bearer ${token}`;

  let body: string | undefined = init?.body;
  if (body === undefined && !['GET', 'HEAD'].includes(method)) {
    body = await req.text();
  }

  const upstream = await fetch(upstreamUrl(path, req.nextUrl.search), {
    method,
    headers,
    body: ['GET', 'HEAD'].includes(method) ? undefined : body,
    cache: 'no-store',
    redirect: 'manual',
  });

  const data = await parseJsonSafe(upstream);
  return { upstream, data };
}

export function jsonResponse(data: unknown, status: number) {
  return NextResponse.json(data ?? {}, { status });
}

export async function refreshSession(req: NextRequest): Promise<{ accessToken: string; refreshToken?: string; payload: any } | null> {
  const refreshToken = getRefreshToken(req);
  if (!refreshToken) return null;
  const upstream = await fetch(upstreamUrl('/auth/refresh'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    cache: 'no-store',
  });
  const data = await parseJsonSafe(upstream);
  if (!upstream.ok || !data?.accessToken) return null;
  return { accessToken: data.accessToken as string, refreshToken: data.refreshToken as string | undefined, payload: data };
}

export function sanitizeAuthPayload(data: any) {
  if (!data || typeof data !== 'object') return data;
  // Do not expose tokens to browser; BFF keeps them in HttpOnly cookies.
  const { accessToken: _a, refreshToken: _r, ...rest } = data;
  return rest;
}

export function isAuthPath(path: string) {
  return path === '/auth/login' || path === '/auth/register' || path === '/auth/refresh' || path === '/auth/logout';
}
