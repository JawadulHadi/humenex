import { NextRequest, NextResponse } from 'next/server';
import { assertSameOrigin, clearAuthCookies, jsonResponse, proxyToUpstream, sanitizeAuthPayload, setAuthCookies } from '@/lib/server/bff';

export async function POST(req: NextRequest) {
  const originError = assertSameOrigin(req);
  if (originError) return originError;

  const { upstream, data } = await proxyToUpstream(req, '/auth/register');
  if (!upstream.ok) {
    const res = jsonResponse(data ?? { message: 'Registration failed' }, upstream.status);
    if (upstream.status === 401) clearAuthCookies(res);
    return res;
  }

  const res = NextResponse.json(sanitizeAuthPayload(data), { status: upstream.status });
  if (data?.accessToken) {
    setAuthCookies(res, data.accessToken, data.refreshToken);
  }
  return res;
}
