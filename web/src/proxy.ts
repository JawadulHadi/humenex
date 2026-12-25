import { NextRequest, NextResponse } from 'next/server';

const ACCESS_COOKIE = 'humenex_access';
const REFRESH_COOKIE = 'humenex_refresh';

function hasSessionCookie(req: NextRequest) {
  return Boolean(req.cookies.get(ACCESS_COOKIE)?.value || req.cookies.get(REFRESH_COOKIE)?.value);
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const hasSession = hasSessionCookie(req);

  const isAppRoute = pathname === '/app' || pathname.startsWith('/app/');
  const isAuthRoute = pathname === '/login' || pathname === '/register';

  if (isAppRoute && !hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && hasSession) {
    const url = req.nextUrl.clone();
    url.pathname = '/app';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/app/:path*', '/login', '/register'],
};
