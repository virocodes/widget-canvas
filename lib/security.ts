import { NextRequest, NextResponse } from 'next/server';

// Rate limiting store (in production, use Redis or database)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT = {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 30, // max requests per window
};

export function rateLimit(req: NextRequest): NextResponse | null {
  const clientIP = 
    req.headers.get('x-forwarded-for') || 
    req.headers.get('x-real-ip') || 
    req.headers.get('x-client-ip') ||
    'unknown';

  const now = Date.now();

  // Clean up old entries
  for (const [ip, data] of rateLimitStore.entries()) {
    if (data.resetTime < now) {
      rateLimitStore.delete(ip);
    }
  }

  // Get or create client data
  let clientData = rateLimitStore.get(clientIP);
  if (!clientData || clientData.resetTime < now) {
    clientData = { count: 0, resetTime: now + RATE_LIMIT.windowMs };
    rateLimitStore.set(clientIP, clientData);
  }

  // Check rate limit
  if (clientData.count >= RATE_LIMIT.maxRequests) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { 
        status: 429,
        headers: {
          'X-RateLimit-Limit': RATE_LIMIT.maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': clientData.resetTime.toString(),
        }
      }
    );
  }

  // Increment counter
  clientData.count++;
  
  // Add rate limit headers to response
  const headers = new Headers();
  headers.set('X-RateLimit-Limit', RATE_LIMIT.maxRequests.toString());
  headers.set('X-RateLimit-Remaining', (RATE_LIMIT.maxRequests - clientData.count).toString());
  headers.set('X-RateLimit-Reset', clientData.resetTime.toString());

  return null; // Continue with the request
}

export function addSecurityHeaders(response: NextResponse): NextResponse {
  // Content Security Policy
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline'; " +
    "style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' data:; " +
    "font-src 'self'; " +
    "connect-src 'self'; " +
    "frame-ancestors 'none'; " +
    "base-uri 'self'; " +
    "form-action 'self';"
  );

  // Other security headers
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  return response;
}