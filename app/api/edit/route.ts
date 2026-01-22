import { NextRequest, NextResponse } from 'next/server';
import { rateLimit, addSecurityHeaders } from '@/lib/security';

export async function POST(req: NextRequest) {
  // Apply rate limiting
  const rateLimitResponse = rateLimit(req);
  if (rateLimitResponse) return rateLimitResponse;

  try {
    const { code, prompt, title } = await req.json();

    // Input validation and sanitization
    if (!code || !prompt || typeof code !== 'string' || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Valid code and prompt are required' },
        { status: 400 }
      );
    }

    // Length validation
    if (code.length > 50000 || prompt.length > 1000) {
      return NextResponse.json(
        { error: 'Input too long' },
        { status: 400 }
      );
    }

    // Content sanitization
    const sanitizedPrompt = prompt
      .replace(/[<>]/g, '')
      .replace(/[\x00-\x1F\x7F]/g, '')
      .trim();

    const sanitizedCode = code
      .replace(/[<>]/g, '')
      .replace(/[\x00-\x1F\x7F]/g, '')
      .trim();

    if (!sanitizedPrompt || !sanitizedCode) {
      return NextResponse.json(
        { error: 'Invalid input content' },
        { status: 400 }
      );
    }

    // For now, return the same code with a note
    // Later you can integrate with Claude API to actually modify the code
    const modifiedCode = sanitizedCode + '\n// Modified based on: ' + sanitizedPrompt;

    const response = NextResponse.json({
      code: modifiedCode,
      title: title || 'Widget'
    });
    return addSecurityHeaders(response);
  } catch (error) {
    console.error('Edit error:', error);
    const errorResponse = NextResponse.json(
      { error: 'Failed to edit widget' },
      { status: 500 }
    );
    return addSecurityHeaders(errorResponse);
  }
}
