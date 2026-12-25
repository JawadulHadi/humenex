import { NextRequest, NextResponse } from 'next/server';
import { clearAuthCookies, jsonResponse, proxyToUpstream, refreshSession, sanitizeAuthPayload, setAuthCookies } from '@/lib/server/bff';

export async function GET(req: NextRequest) {
  const first = await proxyToUpstream(req, '/auth/me');
  if (first.upstream.ok) {
    return NextResponse.json(sanitizeAuthPayload(first.data), { status: 200 });
  }

  if (first.upstream.status !== 401) {
    return jsonResponse(first.data ?? { message: 'Failed to load session' }, first.upstream.status);
  }

  const refreshed = await refreshSession(req);
  if (!refreshed) {
    const res = jsonResponse({ message: 'Unauthorized' }, 401);
    clearAuthCookies(res);
    return res;
  }

  const retry = await proxyToUpstream(req, '/auth/me', { accessToken: refreshed.accessToken });
  if (!retry.upstream.ok) {
    const res = jsonResponse(retry.data ?? { message: 'Unauthorized' }, retry.upstream.status);
    clearAuthCookies(res);
    return res;
  }

  const res = NextResponse.json(sanitizeAuthPayload(retry.data), { status: 200 });
  setAuthCookies(res, refreshed.accessToken, refreshed.refreshToken);
  return res;
}
