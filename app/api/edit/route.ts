import { NextRequest, NextResponse } from 'next/server';

// Security: Sanitize user prompt to prevent injection attacks
function sanitizePrompt(prompt: string): string {
  return prompt
    .trim()
    .replace(/[<>]/g, '') // Remove HTML brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/data:/gi, '') // Remove data: protocol
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .substring(0, 500); // Limit length
}

// Security: Validate generated code for safety
function isValidGeneratedCode(code: string): boolean {
  const dangerousPatterns = [
    /eval\s*\(/,
    /Function\s*\(/,
    /setTimeout\s*\(/,
    /setInterval\s*\(/,
    /XMLHttpRequest/,
    /fetch\s*\(/,
    /document\.write/,
    /innerHTML\s*=/,
    /outerHTML\s*=/,
    /insertAdjacentHTML/,
    /localStorage/,
    /sessionStorage/,
    /window\.location/,
    /window\.open/,
    /postMessage/,
    /Worker/,
    /import\s*\(/,
    /require\s*\(/,
    /process\./,
    /global\./,
    /<script/i,
    /javascript:/i
  ];

  return !dangerousPatterns.some(pattern => pattern.test(code));
}

export async function POST(req: NextRequest) {
  try {
    const { code, prompt, title } = await req.json();

    if (!code || !prompt) {
      return NextResponse.json(
        { error: 'Code and prompt are required' },
        { status: 400 }
      );
    }

    // Security: Validate and sanitize user input
    const sanitizedPrompt = sanitizePrompt(prompt);
    if (!sanitizedPrompt || sanitizedPrompt.length > 500) {
      return NextResponse.json(
        { error: 'Invalid prompt. Must be 1-500 characters.' },
        { status: 400 }
      );
    }

    // Security: Validate existing code
    if (!isValidGeneratedCode(code)) {
      return NextResponse.json(
        { error: 'Invalid code provided' },
        { status: 400 }
      );
    }

    // For now, return the same code with a note
    // Later you can integrate with Claude API to actually modify the code
    const modifiedCode = code + '\n// Modified based on: ' + sanitizedPrompt;

    // Security: Validate modified code before returning
    if (!isValidGeneratedCode(modifiedCode)) {
      return NextResponse.json(
        { error: 'Modified code failed security validation' },
        { status: 500 }
      );
    }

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
