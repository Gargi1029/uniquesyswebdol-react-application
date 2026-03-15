/**
 * AUTHENTICATION CHECK API
 * ========================
 * Verify if user has valid session
 */

import { NextRequest, NextResponse } from 'next/server';
import { isAuthenticated, getSecurityHeaders } from '@/lib/auth-secure';

export async function GET(request: NextRequest) {
  try {
    const authenticated = await isAuthenticated();

    if (authenticated) {
      return NextResponse.json(
        { authenticated: true },
        {
          status: 200,
          headers: getSecurityHeaders(),
        }
      );
    }

    return NextResponse.json(
      { authenticated: false },
      {
        status: 401,
        headers: getSecurityHeaders(),
      }
    );
  } catch (error) {
    console.error('Auth check error:', error);
    
    return NextResponse.json(
      { authenticated: false, error: 'Server error' },
      {
        status: 500,
        headers: getSecurityHeaders(),
      }
    );
  }
}
