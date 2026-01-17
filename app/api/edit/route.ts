import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const EDIT_SYSTEM_PROMPT = `You are a widget code editor. Modify existing JavaScript widget code based on user requests.

Rules:
1. Keep the same structure and parameters (container, data, setData)
2. Only modify what's necessary to fulfill the request
3. Maintain the clean, minimal aesthetic
4. Ensure all state changes still call setData()
5. Return ONLY the modified JavaScript code, no markdown or explanations
6. If the request is unclear, make reasonable assumptions
7. Keep the code functional and working`;

export async function POST(req: NextRequest) {
  try {
    const { code, prompt, title } = await req.json();

    if (!code || !prompt) {
      return NextResponse.json(
        { error: 'Code and prompt are required' },
        { status: 400 }
      );
    }

    let modifiedCode, source;
    
    // Try AI editing first, fallback to simple comment if no API key or error
    if (process.env.OPENAI_API_KEY) {
      try {
        const result = await editWithAI(code, prompt);
        modifiedCode = result.code;
        source = 'ai';
      } catch (aiError) {
        console.warn('AI editing failed, using simple fallback:', aiError);
        modifiedCode = code + '\n// Modified based on: ' + prompt;
        source = 'fallback';
      }
    } else {
      modifiedCode = code + '\n// Modified based on: ' + prompt;
      source = 'fallback';
    }

    return NextResponse.json({
      code: modifiedCode,
      title: title || 'Widget',
      source
    });
  } catch (error) {
    console.error('Edit error:', error);
    return NextResponse.json(
      { error: 'Failed to edit widget' },
      { status: 500 }
    );
  }
}

async function editWithAI(code: string, prompt: string): Promise<{ code: string }> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const completion = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: EDIT_SYSTEM_PROMPT
      },
      {
        role: "user",
        content: `Please modify this widget code based on this request: "${prompt}"\n\nCurrent code:\n${code}\n\nReturn only the modified JavaScript code.`
      }
    ],
    max_tokens: 2000,
    temperature: 0.3,
  });

  const modifiedCode = completion.choices[0]?.message?.content || code;
  
  return {
    code: modifiedCode.trim()
  };
}
