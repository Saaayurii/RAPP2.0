import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export var middleware = (request: NextRequest) => {
  var token = request.cookies.get('auth-token')?.value;
  var pathname = request.nextUrl.pathname;
  var allCookies = request.cookies.getAll();

  console.log('Middleware:', pathname, 'token:', !!token);
  pathname === '/api/auth/me' ? console.log('All cookies:', allCookies.map(c => `${c.name}=${c.value.substring(0, 10)}...`)) : null;

  // Handle specific error routes
  pathname.startsWith('/error-pages') ? NextResponse.next() : null;

  // Redirect old error patterns to new error pages
  pathname === '/500' ? NextResponse.redirect(new URL('/error-pages/500', request.url)) : null;
  pathname === '/403' ? NextResponse.redirect(new URL('/error-pages/403', request.url)) : null;
  pathname === '/503' ? NextResponse.redirect(new URL('/error-pages/503', request.url)) : null;
  pathname === '/offline' ? NextResponse.redirect(new URL('/error-pages/offline', request.url)) : null;

  var isProtectedRoute = pathname.startsWith('/chat') || pathname.startsWith('/call');

  return !token && isProtectedRoute
    ? NextResponse.redirect(new URL('/auth', request.url))
    : NextResponse.next();
  }

export var config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sw.js|manifest.json|icons).*)',
  ],
};