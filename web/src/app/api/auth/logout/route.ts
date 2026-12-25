import { NextRequest, NextResponse } from 'next/server';
import { assertSameOrigin, clearAuthCookies, getRefreshToken, upstreamUrl } from '@/lib/server/bff';

export async function POST(_req: NextRequest) {
  const originError = assertSameOrigin(_req);
  if (originError) return originError;
  const refreshToken = getRefreshToken(_req);
  if (refreshToken) {
    try {
      await fetch(upstreamUrl('/auth/logout'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
        cache: 'no-store',
      });
    } catch {
      // Best-effort revoke; still clear local cookies.
    }
  }

  const res = NextResponse.json({ success: true });
  clearAuthCookies(res);
  return res;
}
