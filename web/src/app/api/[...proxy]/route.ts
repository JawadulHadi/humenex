/**
 * Generic BFF proxy route. Forwards browser API requests to NestJS with cookie-based auth.
 * Applies same-origin checks and transparent access-token refresh on 401.
 */
import { NextRequest, NextResponse } from 'next/server';
import { assertSameOrigin, clearAuthCookies, jsonResponse, proxyToUpstream, refreshSession, setAuthCookies } from '@/lib/server/bff';

type Ctx = { params: Promise<{ proxy?: string[] }> | { proxy?: string[] } };

async function getPath(ctx: Ctx) {
  const p = await Promise.resolve(ctx.params);
  const segments = p?.proxy ?? [];
  return '/' + segments.map(encodeURIComponent).join('/');
}

async function handler(req: NextRequest, ctx: Ctx) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;

  const path = await getPath(ctx);

  // Do not proxy auth endpoints through the generic proxy; they have dedicated handlers.
  if (path.startsWith('/auth/')) {
    return jsonResponse({ message: 'Not found' }, 404);
  }

  const first = await proxyToUpstream(req, path);
  if (first.upstream.status !== 401) {
    return jsonResponse(first.data, first.upstream.status);
  }

  // Attempt a single refresh for transparent session renewal.
  const refreshed = await refreshSession(req);
  if (!refreshed) {
    const res = jsonResponse(first.data ?? { message: 'Unauthorized' }, 401);
    clearAuthCookies(res);
    return res;
  }

  const retry = await proxyToUpstream(req, path, { accessToken: refreshed.accessToken });
  const res = jsonResponse(retry.data, retry.upstream.status);
  if (retry.upstream.ok || retry.upstream.status !== 401) {
    setAuthCookies(res, refreshed.accessToken, refreshed.refreshToken);
  } else {
    clearAuthCookies(res);
  }
  return res;
}

export async function GET(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
export async function POST(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
export async function PUT(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
export async function PATCH(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
export async function DELETE(req: NextRequest, ctx: Ctx) { return handler(req, ctx); }
