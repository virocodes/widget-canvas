import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { code, prompt, title } = await req.json();

    if (!code || !prompt) {
      return NextResponse.json(
        { error: 'Code and prompt are required' },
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
