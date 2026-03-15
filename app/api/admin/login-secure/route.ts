/**
 * SECURE ADMIN LOGIN API
 * ======================
 * Features:
 * - Rate limiting (5 attempts per 15 minutes)
 * - CSRF protection
 * - bcrypt password verification
 * - JWT session tokens
 * - Security headers
 * - IP-based tracking
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  authenticate,
  getClientIP,
  getSecurityHeaders,
} from '@/lib/auth-secure';

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const { password } = await request.json();

    // Validate input
    if (!password || typeof password !== 'string') {
      return NextResponse.json(
        { error: 'Password is required' },
        {
          status: 400,
          headers: getSecurityHeaders(),
        }
      );
    }

    // Get client IP for rate limiting
    const ipAddress = getClientIP(request);

    // Authenticate
    const result = await authenticate(password, ipAddress);

    if (!result.success) {
      const status = result.retryAfter ? 429 : 401;
      
      return NextResponse.json(
        {
          error: result.error,
          attemptsLeft: result.attemptsLeft,
          retryAfter: result.retryAfter,
        },
        {
          status,
          headers: getSecurityHeaders(),
        }
      );
    }

    // Success - return CSRF token in response body
    return NextResponse.json(
      {
        success: true,
        csrfToken: result.csrfToken,
      },
      {
        status: 200,
        headers: getSecurityHeaders(),
      }
    );
  } catch (error) {
    console.error('Login error:', error);
    
    return NextResponse.json(
      { error: 'An error occurred during login' },
      {
        status: 500,
        headers: getSecurityHeaders(),
      }
    );
  }
}

// Only POST method allowed
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    {
      status: 405,
      headers: {
        ...getSecurityHeaders(),
        Allow: 'POST',
      },
    }
  );
}
