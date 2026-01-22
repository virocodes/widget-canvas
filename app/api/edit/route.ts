import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory rate limiting (for production, use Redis or similar)
const rateLimit = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10;

export async function POST(req: NextRequest) {
  try {
    // Rate limiting
    const clientIP = req.ip || req.headers.get('x-forwarded-for') || 'unknown';
    const now = Date.now();
    const clientRateLimit = rateLimit.get(clientIP);

    if (clientRateLimit) {
      if (now > clientRateLimit.resetTime) {
        // Reset window
        rateLimit.set(clientIP, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
      } else if (clientRateLimit.count >= RATE_LIMIT_MAX_REQUESTS) {
        return NextResponse.json(
          { error: 'Rate limit exceeded. Please try again later.' },
          { status: 429 }
        );
      } else {
        clientRateLimit.count++;
      }
    } else {
      rateLimit.set(clientIP, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    }

    const { code, prompt, title } = await req.json();

    if (!code || !prompt) {
      return NextResponse.json(
        { error: 'Code and prompt are required' },
        { status: 400 }
      );
    }

    // Security: Validate inputs
    if (!isValidPrompt(prompt)) {
      return NextResponse.json(
        { error: 'Invalid prompt: Contains forbidden characters or patterns' },
        { status: 400 }
      );
    }

    if (!isValidWidgetCode(code)) {
      return NextResponse.json(
        { error: 'Invalid code: Contains forbidden operations' },
        { status: 400 }
      );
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

// Security: Validate prompt input
function isValidPrompt(prompt: string): boolean {
  // Check length
  if (prompt.length > 1000 || prompt.length < 3) {
    return false;
  }

  // Check for dangerous patterns
  const dangerousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i,
    /eval\s*\(/i,
    /Function\s*\(/i,
    /document\.write/i,
    /innerHTML\s*=/i,
    /outerHTML\s*=/i
  ];

  return !dangerousPatterns.some(pattern => pattern.test(prompt));
}

// Security: Validate widget code
function isValidWidgetCode(code: string): boolean {
  const forbiddenPatterns = [
    /eval\s*\(/,
    /Function\s*\(/,
    /document\.write/,
    /innerHTML\s*=/,
    /outerHTML\s*=/,
    /insertAdjacentHTML/,
    /window\.location/,
    /window\.open/,
    /localStorage/,
    /sessionStorage/,
    /fetch\s*\(/,
    /XMLHttpRequest/,
    /require\s*\(/,
    /import\s+/,
    /process\./,
    /__dirname/,
    /__filename/
  ];

  return !forbiddenPatterns.some(pattern => pattern.test(code));
}
