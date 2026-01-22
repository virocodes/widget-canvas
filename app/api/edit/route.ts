import { NextRequest, NextResponse } from 'next/server';

// Security: Rate limiting store (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 5; // requests per minute for edit endpoint
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute in milliseconds

// Security: Input validation
function validateEditInput(code: string, prompt: string): { isValid: boolean; error?: string } {
  if (!code || typeof code !== 'string') {
    return { isValid: false, error: 'Code is required and must be a string' };
  }

  if (!prompt || typeof prompt !== 'string') {
    return { isValid: false, error: 'Prompt is required and must be a string' };
  }

  // Length validation
  if (code.length > 10000) {
    return { isValid: false, error: 'Code exceeds maximum length' };
  }

  if (prompt.length < 3 || prompt.length > 500) {
    return { isValid: false, error: 'Prompt must be between 3 and 500 characters' };
  }

  // Content validation
  const maliciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i,
    /eval\s*\(/i,
    /function\s*\(/i,
    /document\.cookie/i,
    /localStorage/i,
    /sessionStorage/i,
    /window\./i,
    /global\./i,
    /process\./i,
    /require\s*\(/i,
    /import\s+/i
  ];

  for (const pattern of maliciousPatterns) {
    if (pattern.test(prompt)) {
      return { isValid: false, error: 'Prompt contains prohibited content' };
    }
  }

  return { isValid: true };
}

// Security: Rate limiting middleware
function checkRateLimit(clientId: string): boolean {
  const now = Date.now();
  const clientData = rateLimitStore.get(clientId);

  if (!clientData || now > clientData.resetTime) {
    rateLimitStore.set(clientId, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (clientData.count >= RATE_LIMIT) {
    return false;
  }

  clientData.count++;
  return true;
}

// Security: Get client identifier for rate limiting
function getClientId(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0] : req.ip || 'unknown';
  return ip;
}

// Security: Sanitize code
function sanitizeCode(code: string): string {
  return code
    .replace(/eval\s*\(/gi, '/* eval removed */(')
    .replace(/Function\s*\(/gi, '/* Function removed */(')
    .replace(/setTimeout\s*\(/gi, '/* setTimeout removed */(')
    .replace(/setInterval\s*\(/gi, '/* setInterval removed */(')
    .replace(/XMLHttpRequest/gi, '/* XMLHttpRequest removed */')
    .replace(/fetch\s*\(/gi, '/* fetch removed */(');
}

export async function POST(req: NextRequest) {
  try {
    // Security: Check rate limiting
    const clientId = getClientId(req);
    if (!checkRateLimit(clientId)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    const { code, prompt, title } = await req.json();

    // Security: Validate input
    const validation = validateEditInput(code, prompt);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // For now, return the same code with a note
    // Later you can integrate with Claude API to actually modify the code
    const modifiedCode = code + '\n// Modified based on: ' + prompt;

    // Security: Sanitize the modified code
    const sanitizedCode = sanitizeCode(modifiedCode);

    // Security: Add security headers
    const response = NextResponse.json({
      code: sanitizedCode,
      title: title || 'Widget'
    });
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    return response;
  } catch (error) {
    console.error('Edit error:', error);
    return NextResponse.json(
      { error: 'Failed to edit widget' },
      { status: 500 }
    );
  }
}
