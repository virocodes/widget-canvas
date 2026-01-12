# AI Integration Guide

This guide explains how to integrate Claude API or other LLMs for dynamic widget generation and editing.

## Current Implementation

Currently, the app uses pre-defined widget templates based on keyword matching. The templates are in:
- `/app/api/generate/route.ts` - Widget generation
- `/app/api/edit/route.ts` - Widget editing

## Integrating Claude API

### 1. Install the Anthropic SDK

```bash
npm install @anthropic-ai/sdk
```

### 2. Add your API key

Create a `.env.local` file:

```
ANTHROPIC_API_KEY=your_api_key_here
```

### 3. Update the generate route

Replace `/app/api/generate/route.ts` with:

```typescript
import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are a widget code generator. Generate clean, functional JavaScript code for interactive widgets.

Rules:
1. Use vanilla JavaScript - NO React, Vue, or other frameworks
2. The code will be executed with three parameters: container (DOM element), data (object), and setData (function)
3. Create all elements using document.createElement and append to container
4. Use modern CSS with inline styles
5. Keep the code clean, minimal, and functional
6. For interactive widgets (todo lists, notes, etc.), use the data object to persist state
7. Call setData(newData) whenever the data changes to persist it
8. Make the UI beautiful and minimal - clean white backgrounds, subtle borders, good spacing
9. Use the SF Pro font family: font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', system-ui, sans-serif
10. Return ONLY the JavaScript code in a JSON response with 'code' and 'title' fields

Example response format:
{
  "code": "const wrapper = document.createElement('div'); ...",
  "title": "Todo List"
}`;

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: \`Generate a widget: \${prompt}\`
        }
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const result = JSON.parse(content.text);

    return NextResponse.json({
      code: result.code,
      title: result.title
    });
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate widget' },
      { status: 500 }
    );
  }
}
```

### 4. Update the edit route

Replace `/app/api/edit/route.ts` with:

```typescript
import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { code, prompt, title } = await req.json();

    if (!code || !prompt) {
      return NextResponse.json(
        { error: 'Code and prompt are required' },
        { status: 400 }
      );
    }

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      system: 'You are a code editor. Modify the provided widget code based on the user\'s request. Return only a JSON object with "code" and "title" fields.',
      messages: [
        {
          role: 'user',
          content: \`Current code:\n\n\${code}\n\nModification request: \${prompt}\n\nReturn modified code and title as JSON.\`
        }
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const result = JSON.parse(content.text);

    return NextResponse.json({
      code: result.code,
      title: result.title || title
    });
  } catch (error) {
    console.error('Edit error:', error);
    return NextResponse.json(
      { error: 'Failed to edit widget' },
      { status: 500 }
    );
  }
}
```

## Using OpenAI Instead

Install the OpenAI SDK:

```bash
npm install openai
```

Update your `.env.local`:

```
OPENAI_API_KEY=your_api_key_here
```

Then modify the routes to use OpenAI's API instead:

```typescript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// In your POST function:
const completion = await openai.chat.completions.create({
  model: 'gpt-4',
  messages: [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: \`Generate a widget: \${prompt}\` }
  ],
  response_format: { type: 'json_object' }
});

const result = JSON.parse(completion.choices[0].message.content);
```

## Security Considerations

1. **Never expose API keys** - Always use environment variables
2. **Sanitize generated code** - Consider adding code validation
3. **Rate limiting** - Implement rate limiting for API calls
4. **User authentication** - Add auth before deploying publicly
5. **Content moderation** - Filter inappropriate prompts

## Testing

1. Test with simple widgets first (counter, notes)
2. Verify data persistence works correctly
3. Test error handling for malformed code
4. Check that generated code is sandboxed properly

## Deployment

When deploying to Vercel or other platforms:

1. Add environment variables in the dashboard
2. Ensure serverless function timeout is sufficient
3. Monitor API usage and costs
4. Set up error tracking (Sentry, LogRocket, etc.)
