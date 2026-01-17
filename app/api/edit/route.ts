import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory rate limiting (for production, use Redis or similar)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 20; // 20 requests per minute for edit

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  record.count++;
  return true;
}

function getClientIP(req: NextRequest): string {
  return req.headers.get('x-forwarded-for') || 
         req.headers.get('x-real-ip') || 
         'unknown';
}

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const clientIP = getClientIP(req);
    if (!checkRateLimit(clientIP)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    const { code, prompt, title } = await req.json();

    // Input validation
    if (!code || !prompt) {
      return NextResponse.json(
        { error: 'Code and prompt are required' },
        { status: 400 }
      );
    }

    // Security: Validate input types and lengths
    if (typeof code !== 'string' || code.length > 50000) {
      return NextResponse.json(
        { error: 'Invalid code: must be a string under 50000 characters' },
        { status: 400 }
      );
    }

    if (typeof prompt !== 'string' || prompt.length > 1000) {
      return NextResponse.json(
        { error: 'Invalid prompt: must be a string under 1000 characters' },
        { status: 400 }
      );
    }

    if (title && (typeof title !== 'string' || title.length > 100)) {
      return NextResponse.json(
        { error: 'Invalid title: must be a string under 100 characters' },
        { status: 400 }
      );
    }

    // Security: Check for malicious patterns
    const maliciousPatterns = [
      /<script/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /eval\s*\(/i,
      /Function\s*\(/i,
    ];

    for (const pattern of maliciousPatterns) {
      if (pattern.test(prompt) || (title && pattern.test(title))) {
        return NextResponse.json(
          { error: 'Invalid input: contains potentially malicious content' },
          { status: 400 }
        );
      }
    }

    // For now, return the same code with a note
    // Later you can integrate with Claude API to actually modify the code
    const modifiedCode = code + '\n// Modified based on: ' + prompt;

    return NextResponse.json({
      code: modifiedCode,
      title: title || 'Widget'
    });
  } catch (error) {
    console.error('Edit error:', error);
    return NextResponse.json(
      { error: 'Failed to edit widget' },
      { status: 500 }
    );
  }
}
