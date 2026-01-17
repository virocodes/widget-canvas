import { NextRequest, NextResponse } from 'next/server';
import { validateInput, validateWidgetCode } from '../../lib/security';

export async function POST(req: NextRequest) {
  try {
    const { code, prompt, title } = await req.json();

    // Validate required fields
    if (!code || !prompt) {
      return NextResponse.json(
        { error: 'Code and prompt are required' },
        { status: 400 }
      );
    }

    // Validate and sanitize inputs
    const codeValidation = validateWidgetCode(code);
    if (!codeValidation.isValid) {
      return NextResponse.json(
        { error: 'Invalid code: ' + codeValidation.error },
        { status: 400 }
      );
    }

    const promptValidation = validateInput(prompt);
    if (!promptValidation.isValid) {
      return NextResponse.json(
        { error: 'Invalid prompt: ' + promptValidation.error },
        { status: 400 }
      );
    }

    // For now, return the same code with a safe note
    // Later you can integrate with Claude API to actually modify the code
    const safeNote = `\n// Modified based on: ${promptValidation.sanitized!.substring(0, 100)}`;
    const modifiedCode = code + safeNote;

    // Validate the modified code
    const modifiedValidation = validateWidgetCode(modifiedCode);
    if (!modifiedValidation.isValid) {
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
