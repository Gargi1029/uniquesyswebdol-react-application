/**
 * RATE LIMITING MIDDLEWARE
 * =========================
 * Protects public APIs from spam and DoS attacks
 * 
 * Features:
 * - IP-based rate limiting
 * - Configurable time windows and max requests
 * - In-memory storage (use Redis in production cluster)
 * - Automatic cleanup of expired entries
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

interface RateLimitConfig {
  windowMs: number;    // Time window in milliseconds
  maxRequests: number; // Maximum requests per window
}

// In-memory storage for rate limiting
// Use Redis for production with multiple servers
const rateLimitStore = new Map<string, RateLimitEntry>();

// Default configurations for different endpoints
export const RATE_LIMITS = {
  CONTACT_FORM: {
    windowMs: 60 * 60 * 1000, // 1 hour
    maxRequests: 5,
  },
  API_DEFAULT: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
  },
  AUTH_LOGIN: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5,
  },
} as const;

/**
 * Get client IP address from request
 */
export function getClientIP(request: Request): string {
  // Check various headers for IP (handles proxies and load balancers)
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  const realIP = request.headers.get('x-real-ip');
  if (realIP) {
    return realIP;
  }
  
  // Fallback to a default (won't work in production but safe for dev)
  return 'unknown';
}

/**
 * Check if request should be rate limited
 * @returns true if rate limit exceeded, false if allowed
 */
export function isRateLimited(
  identifier: string,
  config: RateLimitConfig
): { limited: boolean; retryAfter?: number; remaining?: number } {
  const now = Date.now();
  const key = identifier;
  
  // Get or create rate limit entry
  let entry = rateLimitStore.get(key);
  
  // Clean up expired entry
  if (entry && entry.resetAt < now) {
    rateLimitStore.delete(key);
    entry = undefined;
  }
  
  // Create new entry if doesn't exist
  if (!entry) {
    entry = {
      count: 1,
      resetAt: now + config.windowMs,
    };
    rateLimitStore.set(key, entry);
    
    return {
      limited: false,
      remaining: config.maxRequests - 1,
    };
  }
  
  // Check if limit exceeded
  if (entry.count >= config.maxRequests) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return {
      limited: true,
      retryAfter,
      remaining: 0,
    };
  }
  
  // Increment counter
  entry.count++;
  rateLimitStore.set(key, entry);
  
  return {
    limited: false,
    remaining: config.maxRequests - entry.count,
  };
}

/**
 * Rate limit middleware for API routes
 */
export async function rateLimit(
  request: Request,
  config: RateLimitConfig = RATE_LIMITS.API_DEFAULT
): Promise<Response | null> {
  const ip = getClientIP(request);
  const url = new URL(request.url);
  const identifier = `${ip}:${url.pathname}`;
  
  const result = isRateLimited(identifier, config);
  
  if (result.limited) {
    return new Response(
      JSON.stringify({
        error: 'Too many requests',
        message: 'You have exceeded the rate limit. Please try again later.',
        retryAfter: result.retryAfter,
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': String(result.retryAfter),
          'X-RateLimit-Limit': String(config.maxRequests),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(Math.ceil(Date.now() / 1000) + (result.retryAfter || 0)),
        },
      }
    );
  }
  
  // Add rate limit headers to response
  return null; // No rate limit, proceed with request
}

/**
 * Get rate limit headers for successful responses
 */
export function getRateLimitHeaders(
  identifier: string,
  config: RateLimitConfig
): Record<string, string> {
  const entry = rateLimitStore.get(identifier);
  
  if (!entry) {
    return {
      'X-RateLimit-Limit': String(config.maxRequests),
      'X-RateLimit-Remaining': String(config.maxRequests),
    };
  }
  
  const remaining = Math.max(0, config.maxRequests - entry.count);
  const resetTime = Math.ceil(entry.resetAt / 1000);
  
  return {
    'X-RateLimit-Limit': String(config.maxRequests),
    'X-RateLimit-Remaining': String(remaining),
    'X-RateLimit-Reset': String(resetTime),
  };
}

/**
 * Cleanup expired rate limit entries (run periodically)
 */
export function cleanupRateLimits(): void {
  const now = Date.now();
  let cleaned = 0;
  
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt < now) {
      rateLimitStore.delete(key);
      cleaned++;
    }
  }
  
  if (cleaned > 0) {
    console.log(`[Rate Limit] Cleaned up ${cleaned} expired entries`);
  }
}

// Run cleanup every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupRateLimits, 5 * 60 * 1000);
}

/**
 * Helper function for Next.js API routes
 */
export async function withRateLimit(
  request: Request,
  config: RateLimitConfig,
  handler: () => Promise<Response>
): Promise<Response> {
  const rateLimitResponse = await rateLimit(request, config);
  
  if (rateLimitResponse) {
    return rateLimitResponse;
  }
  
  const response = await handler();
  
  // Add rate limit headers to successful response
  const ip = getClientIP(request);
  const url = new URL(request.url);
  const identifier = `${ip}:${url.pathname}`;
  const headers = getRateLimitHeaders(identifier, config);
  
  Object.entries(headers).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  
  return response;
}
