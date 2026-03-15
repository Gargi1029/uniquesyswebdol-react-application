/**
 * SECURE ADMIN LOGOUT API
 * =======================
 * Destroys session and clears cookies
 */

import { NextRequest, NextResponse } from 'next/server';
import { destroySession, getSecurityHeaders } from '@/lib/auth-secure';

export async function POST(request: NextRequest) {
  try {
    await destroySession();

    return NextResponse.json(
      { success: true, message: 'Logged out successfully' },
      {
        status: 200,
        headers: getSecurityHeaders(),
      }
    );
  } catch (error) {
    console.error('Logout error:', error);
    
    return NextResponse.json(
      { error: 'An error occurred during logout' },
      {
        status: 500,
        headers: getSecurityHeaders(),
      }
    );
  }
}
