import { NextRequest, NextResponse } from 'next/server';

// Security: Rate limiting store (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 10; // requests per minute
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute in milliseconds

// Security: Input validation and sanitization
function validatePrompt(prompt: string): { isValid: boolean; error?: string } {
  if (!prompt || typeof prompt !== 'string') {
    return { isValid: false, error: 'Prompt is required and must be a string' };
  }

  // Length validation
  if (prompt.length < 3 || prompt.length > 500) {
    return { isValid: false, error: 'Prompt must be between 3 and 500 characters' };
  }

  // Content validation - check for malicious patterns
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

// Security: Sanitize generated code
function sanitizeCode(code: string): string {
  // Remove any potentially dangerous patterns
  return code
    .replace(/eval\s*\(/gi, '/* eval removed */(')
    .replace(/Function\s*\(/gi, '/* Function removed */(')
    .replace(/setTimeout\s*\(/gi, '/* setTimeout removed */(')
    .replace(/setInterval\s*\(/gi, '/* setInterval removed */(')
    .replace(/XMLHttpRequest/gi, '/* XMLHttpRequest removed */')
    .replace(/fetch\s*\(/gi, '/* fetch removed */(');
}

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
    // Security: Check rate limiting
    const clientId = getClientId(req);
    if (!checkRateLimit(clientId)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    const { prompt } = await req.json();

    // Security: Validate input
    const validation = validatePrompt(prompt);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    // Generate widget code
    const code = generateWidgetCode(prompt);
    const title = generateTitle(prompt);

    // Security: Sanitize generated code
    const sanitizedCode = sanitizeCode(code);

    // Security: Add security headers
    const response = NextResponse.json({ code: sanitizedCode, title });
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    return response;
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate widget' },
      { status: 500 }
    );
  }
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

function generateWidgetCode(prompt: string): string {
  const lower = prompt.toLowerCase();

  // Todo List Widget
  if (lower.includes('todo') || lower.includes('task')) {
    return `
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 24px; height: 100%; display: flex; flex-direction: column; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

const todos = data.todos || [];

const input = document.createElement('input');
input.type = 'text';
input.placeholder = 'add a task...';
input.style.cssText = 'width: 100%; padding: 12px; border: 1px solid #e5e5e5; border-radius: 8px; font-size: 14px; outline: none; margin-bottom: 16px;';

const list = document.createElement('div');
list.style.cssText = 'flex: 1; overflow-y: auto;';

function render() {
  list.innerHTML = '';
  todos.forEach((todo, index) => {
    const item = document.createElement('div');
    item.style.cssText = 'display: flex; align-items: center; padding: 12px; border-radius: 6px; margin-bottom: 8px; transition: background 0.2s;';
    item.onmouseenter = () => item.style.background = '#f9f9f9';
    item.onmouseleave = () => item.style.background = 'transparent';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.style.cssText = 'width: 18px; height: 18px; margin-right: 12px; cursor: pointer;';
    checkbox.onchange = () => {
      todos[index].done = checkbox.checked;
      setData({ todos: [...todos] });
      render();
    };

    const text = document.createElement('span');
    text.textContent = todo.text;
    text.style.cssText = \`flex: 1; font-size: 14px; \${todo.done ? 'text-decoration: line-through; opacity: 0.5;' : ''}\`;

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '×';
    deleteBtn.style.cssText = 'width: 24px; height: 24px; border: none; background: none; font-size: 20px; cursor: pointer; opacity: 0.4; transition: opacity 0.2s;';
    deleteBtn.onmouseenter = () => deleteBtn.style.opacity = '1';
    deleteBtn.onmouseleave = () => deleteBtn.style.opacity = '0.4';
    deleteBtn.onclick = () => {
      todos.splice(index, 1);
      setData({ todos: [...todos] });
      render();
    };

    item.appendChild(checkbox);
    item.appendChild(text);
    item.appendChild(deleteBtn);
    list.appendChild(item);
  });
}

input.onkeydown = (e) => {
  if (e.key === 'Enter' && input.value.trim()) {
    todos.push({ text: input.value.trim(), done: false });
    setData({ todos: [...todos] });
    input.value = '';
    render();
  }
};

wrapper.appendChild(input);
wrapper.appendChild(list);
container.appendChild(wrapper);

render();`;
  }

  // Notes Widget
  if (lower.includes('note')) {
    return `
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 24px; height: 100%; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

const textarea = document.createElement('textarea');
textarea.value = data.content || '';
textarea.placeholder = 'start typing...';
textarea.style.cssText = 'width: 100%; height: 100%; border: none; outline: none; font-size: 14px; resize: none; line-height: 1.6;';

textarea.oninput = () => {
  setData({ content: textarea.value });
};

wrapper.appendChild(textarea);
container.appendChild(wrapper);`;
  }

  // Counter Widget
  if (lower.includes('counter')) {
    return `
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 24px; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

let count = data.count || 0;

const display = document.createElement('div');
display.textContent = count;
display.style.cssText = 'font-size: 72px; font-weight: 300; margin-bottom: 32px;';

const btnContainer = document.createElement('div');
btnContainer.style.cssText = 'display: flex; gap: 12px;';

const decrementBtn = document.createElement('button');
decrementBtn.textContent = '−';
decrementBtn.style.cssText = 'width: 60px; height: 60px; border: 1px solid #e5e5e5; background: white; border-radius: 50%; font-size: 24px; cursor: pointer; transition: all 0.2s;';
decrementBtn.onmouseenter = () => { decrementBtn.style.background = '#f5f5f5'; decrementBtn.style.transform = 'scale(1.05)'; };
decrementBtn.onmouseleave = () => { decrementBtn.style.background = 'white'; decrementBtn.style.transform = 'scale(1)'; };
decrementBtn.onclick = () => {
  count--;
  display.textContent = count;
  setData({ count });
};

const incrementBtn = document.createElement('button');
incrementBtn.textContent = '+';
incrementBtn.style.cssText = 'width: 60px; height: 60px; border: 1px solid #e5e5e5; background: white; border-radius: 50%; font-size: 24px; cursor: pointer; transition: all 0.2s;';
incrementBtn.onmouseenter = () => { incrementBtn.style.background = '#f5f5f5'; incrementBtn.style.transform = 'scale(1.05)'; };
incrementBtn.onmouseleave = () => { incrementBtn.style.background = 'white'; incrementBtn.style.transform = 'scale(1)'; };
incrementBtn.onclick = () => {
  count++;
  display.textContent = count;
  setData({ count });
};

const resetBtn = document.createElement('button');
resetBtn.textContent = 'reset';
resetBtn.style.cssText = 'margin-top: 24px; padding: 10px 24px; border: 1px solid #e5e5e5; background: white; border-radius: 20px; font-size: 13px; cursor: pointer; transition: all 0.2s;';
resetBtn.onmouseenter = () => { resetBtn.style.background = '#f5f5f5'; };
resetBtn.onmouseleave = () => { resetBtn.style.background = 'white'; };
resetBtn.onclick = () => {
  count = 0;
  display.textContent = count;
  setData({ count });
};

btnContainer.appendChild(decrementBtn);
btnContainer.appendChild(incrementBtn);

wrapper.appendChild(display);
wrapper.appendChild(btnContainer);
wrapper.appendChild(resetBtn);
container.appendChild(wrapper);`;
  }

  // Timer Widget
  if (lower.includes('timer') || lower.includes('stopwatch')) {
    return `
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 24px; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

let seconds = 0;
let interval = null;

const display = document.createElement('div');
display.style.cssText = 'font-size: 48px; font-weight: 300; margin-bottom: 32px; font-variant-numeric: tabular-nums;';

function formatTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return \`\${String(m).padStart(2, '0')}:\${String(s).padStart(2, '0')}\`;
}

display.textContent = formatTime(seconds);

const btnContainer = document.createElement('div');
btnContainer.style.cssText = 'display: flex; gap: 12px;';

const startBtn = document.createElement('button');
startBtn.textContent = 'start';
startBtn.style.cssText = 'padding: 12px 28px; border: 1px solid #000; background: #000; color: white; border-radius: 24px; font-size: 14px; cursor: pointer; transition: all 0.2s;';
startBtn.onmouseenter = () => startBtn.style.background = '#333';
startBtn.onmouseleave = () => startBtn.style.background = '#000';
startBtn.onclick = () => {
  if (!interval) {
    interval = setInterval(() => {
      seconds++;
      display.textContent = formatTime(seconds);
    }, 1000);
  }
};

const stopBtn = document.createElement('button');
stopBtn.textContent = 'stop';
stopBtn.style.cssText = 'padding: 12px 28px; border: 1px solid #e5e5e5; background: white; border-radius: 24px; font-size: 14px; cursor: pointer; transition: all 0.2s;';
stopBtn.onmouseenter = () => stopBtn.style.background = '#f5f5f5';
stopBtn.onmouseleave = () => stopBtn.style.background = 'white';
stopBtn.onclick = () => {
  if (interval) {
    clearInterval(interval);
    interval = null;
  }
};

const resetBtn = document.createElement('button');
resetBtn.textContent = 'reset';
resetBtn.style.cssText = 'padding: 12px 28px; border: 1px solid #e5e5e5; background: white; border-radius: 24px; font-size: 14px; cursor: pointer; transition: all 0.2s;';
resetBtn.onmouseenter = () => resetBtn.style.background = '#f5f5f5';
resetBtn.onmouseleave = () => resetBtn.style.background = 'white';
resetBtn.onclick = () => {
  if (interval) clearInterval(interval);
  interval = null;
  seconds = 0;
  display.textContent = formatTime(seconds);
};

btnContainer.appendChild(startBtn);
btnContainer.appendChild(stopBtn);
btnContainer.appendChild(resetBtn);

wrapper.appendChild(display);
wrapper.appendChild(btnContainer);
container.appendChild(wrapper);`;
  }

  // Calculator Widget
  if (lower.includes('calculator') || lower.includes('calc')) {
    return `
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 20px; height: 100%; display: flex; flex-direction: column; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

let display = '0';
let currentValue = 0;
let operator = null;
let waitingForOperand = false;

const screen = document.createElement('div');
screen.textContent = display;
screen.style.cssText = 'font-size: 36px; text-align: right; padding: 16px; margin-bottom: 16px; border-radius: 8px; background: #f5f5f5; min-height: 60px; display: flex; align-items: center; justify-content: flex-end; font-variant-numeric: tabular-nums;';

const buttons = [
  ['C', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '=']
];

const grid = document.createElement('div');
grid.style.cssText = 'display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; flex: 1;';

function calculate() {
  const value = parseFloat(display);
  if (operator === '+') currentValue += value;
  else if (operator === '−') currentValue -= value;
  else if (operator === '×') currentValue *= value;
  else if (operator === '÷') currentValue /= value;
  else currentValue = value;
}

buttons.forEach(row => {
  row.forEach(btn => {
    const button = document.createElement('button');
    button.textContent = btn;
    button.style.cssText = \`padding: 20px; border: 1px solid #e5e5e5; background: \${['÷','×','−','+','='].includes(btn) ? '#000' : 'white'}; color: \${['÷','×','−','+','='].includes(btn) ? 'white' : '#000'}; border-radius: 8px; font-size: 18px; cursor: pointer; transition: all 0.15s;\`;
    button.onmouseenter = () => button.style.transform = 'scale(0.95)';
    button.onmouseleave = () => button.style.transform = 'scale(1)';

    button.onclick = () => {
      if (btn >= '0' && btn <= '9') {
        if (waitingForOperand) {
          display = btn;
          waitingForOperand = false;
        } else {
          display = display === '0' ? btn : display + btn;
        }
      } else if (btn === '.') {
        if (!display.includes('.')) display += '.';
      } else if (btn === 'C') {
        display = '0';
        currentValue = 0;
        operator = null;
        waitingForOperand = false;
      } else if (btn === '±') {
        display = String(parseFloat(display) * -1);
      } else if (btn === '%') {
        display = String(parseFloat(display) / 100);
      } else if (['+','−','×','÷'].includes(btn)) {
        if (operator && !waitingForOperand) calculate();
        else currentValue = parseFloat(display);
        operator = btn;
        waitingForOperand = true;
      } else if (btn === '=') {
        if (operator) {
          calculate();
          display = String(currentValue);
          operator = null;
        }
      }
      screen.textContent = display;
    };

    if (btn === '0') button.style.gridColumn = 'span 2';
    grid.appendChild(button);
  });
});

wrapper.appendChild(screen);
wrapper.appendChild(grid);
container.appendChild(wrapper);`;
  }

  // Default simple widget
  return `
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 24px; height: 100%; display: flex; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

const text = document.createElement('div');
text.textContent = 'Widget ready';
text.style.cssText = 'font-size: 18px; color: #999;';

wrapper.appendChild(text);
container.appendChild(wrapper);`;
}
