import { NextRequest, NextResponse } from 'next/server';
import { assertSameOrigin, clearAuthCookies, getRefreshToken, jsonResponse, sanitizeAuthPayload, setAuthCookies, upstreamUrl } from '@/lib/server/bff';

async function parseJsonSafe(res: Response) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function POST(req: NextRequest) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;
  const refreshToken = getRefreshToken(req);
  if (!refreshToken) {
    const res = jsonResponse({ message: 'No refresh session' }, 401);
    clearAuthCookies(res);
    return res;
  }

  const upstream = await fetch(upstreamUrl('/auth/refresh'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
    cache: 'no-store',
  });
  const data = await parseJsonSafe(upstream);

  if (!upstream.ok || !data?.accessToken) {
    const res = jsonResponse(data ?? { message: 'Session refresh failed' }, upstream.status || 401);
    clearAuthCookies(res);
    return res;
  }

  const res = NextResponse.json(sanitizeAuthPayload(data), { status: 200 });
  setAuthCookies(res, data.accessToken, data.refreshToken);
  return res;
}
