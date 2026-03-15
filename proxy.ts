import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const SESSION_COOKIE_NAME = 'ubs_admin_session';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // TEMPORARY: Disable admin authentication for all /admin routes
  // Remove this block to re-enable login protection
  // if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
  //   ...existing code...
  // }

  // Add caching headers for performance optimization
  const response = NextResponse.next();

  // Cache API responses for 1 minute (public GET endpoints only)
  if (pathname.startsWith('/api/') && request.method === 'GET' && !pathname.startsWith('/api/admin/')) {
    response.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
  }

  // Cache static assets for 1 year
  if (
    pathname.startsWith('/_next/static') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/logos/') ||
    pathname.startsWith('/models/') ||
    pathname.endsWith('.jpg') ||
    pathname.endsWith('.png') ||
    pathname.endsWith('.svg') ||
    pathname.endsWith('.webp') ||
    pathname.endsWith('.glb')
  ) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  }

  // Don't cache admin API routes (always fresh data)
  if (pathname.startsWith('/api/admin/')) {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  }

  return response;
}

// JWT session validation
function validateJWTSession(token: string): boolean {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { email: string; exp: number };

    // Check if token is expired
    if (decoded.exp && decoded.exp < Date.now() / 1000) {
      return false;
    }

    // Token is valid
    return true;
  } catch (error) {
    console.error('JWT validation error:', error);
    return false;
  }
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/admin/:path*',
  ],
};
