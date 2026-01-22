import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are a widget code generator. Generate clean, functional JavaScript code for interactive widgets.

Rules:
1. Use vanilla JavaScript - NO React, Vue, or other frameworks
2. The code will be executed with three parameters: container (DOM element), data (object), and setData (function)
3. Create all elements using document.createElement and append to container
4. Use modern CSS with inline styles or style tags
5. Keep the code clean, minimal, and functional
6. For interactive widgets (todo lists, notes, etc.), use the data object to persist state
7. Call setData(newData) whenever the data changes to persist it
8. Make the UI beautiful and minimal - clean white backgrounds, subtle borders, good spacing
9. Use the SF Pro font family: font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', system-ui, sans-serif
10. Return ONLY the JavaScript code, no markdown, no explanations

Example structure for a todo widget:
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 20px; height: 100%;';

const todos = data.todos || [];

// Create UI elements...
// Add event listeners that call setData({ todos: newTodos })

container.appendChild(wrapper);`;

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Return secure widget identifiers instead of executable code
    const widgetType = generateWidgetType(prompt);
    const title = generateTitle(prompt);

    return NextResponse.json({ 
      code: widgetType, // Return identifier, not executable code
      title,
      type: widgetType // Explicitly mark the widget type
    });
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate widget' },
      { status: 500 }
    );
  }
}

function generateWidgetType(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes('todo') || lower.includes('task')) return 'todo';
  if (lower.includes('note')) return 'notes';
  if (lower.includes('counter')) return 'counter';
  if (lower.includes('timer') || lower.includes('clock')) return 'timer';
  if (lower.includes('calculator') || lower.includes('calc')) return 'calculator';
  return 'default';
}

function generateTitle(prompt: string): string {
  const lower = prompt.toLowerCase();
  if (lower.includes('todo') || lower.includes('task')) return 'Todo List';
  if (lower.includes('note')) return 'Notes';
  if (lower.includes('counter')) return 'Counter';
  if (lower.includes('timer') || lower.includes('clock')) return 'Timer';
  if (lower.includes('calculator') || lower.includes('calc')) return 'Calculator';
  return 'Widget';
}


