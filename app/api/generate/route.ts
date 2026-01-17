import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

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

    // Try AI generation first, fallback to templates if no API key or error
    let code, title, source;
    
    if (process.env.OPENAI_API_KEY) {
      try {
        const result = await generateWithAI(prompt);
        code = result.code;
        title = result.title;
        source = 'ai';
      } catch (aiError) {
        console.warn('AI generation failed, falling back to templates:', aiError);
        code = generateWidgetCode(prompt);
        title = generateTitle(prompt);
        source = 'template';
      }
    } else {
      code = generateWidgetCode(prompt);
      title = generateTitle(prompt);
      source = 'template';
    }

    return NextResponse.json({ code, title, source });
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
  if (lower.includes('calendar') || lower.includes('date')) return 'Calendar';
  if (lower.includes('weather') || lower.includes('forecast')) return 'Weather';
  if (lower.includes('bookmark') || lower.includes('link') || lower.includes('url')) return 'Bookmarks';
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

  // Calendar Widget
  if (lower.includes('calendar') || lower.includes('date')) {
    return `
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 20px; height: 100%; display: flex; flex-direction: column; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const header = document.createElement('div');
header.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;';

const prevBtn = document.createElement('button');
prevBtn.textContent = '‹';
prevBtn.style.cssText = 'width: 32px; height: 32px; border: 1px solid #e5e5e5; background: white; border-radius: 50%; font-size: 18px; cursor: pointer; transition: all 0.2s;';
prevBtn.onmouseenter = () => prevBtn.style.background = '#f5f5f5';
prevBtn.onmouseleave = () => prevBtn.style.background = 'white';
prevBtn.onclick = () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  renderCalendar();
};

const monthYear = document.createElement('div');
monthYear.style.cssText = 'font-size: 16px; font-weight: 500; text-align: center;';

const nextBtn = document.createElement('button');
nextBtn.textContent = '›';
nextBtn.style.cssText = 'width: 32px; height: 32px; border: 1px solid #e5e5e5; background: white; border-radius: 50%; font-size: 18px; cursor: pointer; transition: all 0.2s;';
nextBtn.onmouseenter = () => nextBtn.style.background = '#f5f5f5';
nextBtn.onmouseleave = () => nextBtn.style.background = 'white';
nextBtn.onclick = () => {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  renderCalendar();
};

header.appendChild(prevBtn);
header.appendChild(monthYear);
header.appendChild(nextBtn);

const calendar = document.createElement('div');
calendar.style.cssText = 'flex: 1;';

function renderCalendar() {
  monthYear.textContent = \`\${monthNames[currentMonth]} \${currentYear}\`;
  
  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const today = new Date();
  const isCurrentMonth = today.getMonth() === currentMonth && today.getFullYear() === currentYear;
  const todayDate = today.getDate();

  let html = '<div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; text-align: center; font-size: 12px;">';
  
  // Day headers
  const dayHeaders = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  dayHeaders.forEach(day => {
    html += \`<div style="font-weight: 500; color: #999; padding: 8px 0;">\${day}</div>\`;
  });
  
  // Empty cells for days before month starts
  for (let i = 0; i < firstDay; i++) {
    html += '<div></div>';
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const isToday = isCurrentMonth && day === todayDate;
    html += \`<div style="padding: 8px 0; border-radius: 4px; cursor: pointer; \${isToday ? 'background: #000; color: white;' : 'transition: background 0.2s;'}" onmouseover="this.style.background='\${isToday ? '#000' : '#f5f5f5'}'" onmouseout="this.style.background='\${isToday ? '#000' : 'transparent'}'">\${day}</div>\`;
  }
  
  html += '</div>';
  calendar.innerHTML = html;
}

wrapper.appendChild(header);
wrapper.appendChild(calendar);
container.appendChild(wrapper);

renderCalendar();`;
  }

  // Weather Widget
  if (lower.includes('weather') || lower.includes('forecast')) {
    return `
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 24px; height: 100%; display: flex; flex-direction: column; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

const weatherData = data.weatherData || {
  location: 'San Francisco',
  temp: 72,
  condition: 'Partly Cloudy',
  high: 75,
  low: 65,
  humidity: 65,
  wind: 8
};

const location = document.createElement('div');
location.textContent = weatherData.location;
location.style.cssText = 'font-size: 14px; color: #999; margin-bottom: 8px; text-align: center;';

const tempDisplay = document.createElement('div');
tempDisplay.style.cssText = 'text-align: center; margin-bottom: 16px;';

const temp = document.createElement('div');
temp.textContent = \`\${weatherData.temp}°\`;
temp.style.cssText = 'font-size: 64px; font-weight: 200; line-height: 1;';

const condition = document.createElement('div');
condition.textContent = weatherData.condition;
condition.style.cssText = 'font-size: 16px; color: #666; margin-top: 8px;';

tempDisplay.appendChild(temp);
tempDisplay.appendChild(condition);

const details = document.createElement('div');
details.style.cssText = 'display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 16px; background: #f5f5f5; border-radius: 8px; font-size: 14px;';

const highLow = document.createElement('div');
highLow.innerHTML = \`<div style="color: #999; font-size: 12px;">HIGH/LOW</div><div style="font-weight: 500;">\${weatherData.high}° / \${weatherData.low}°</div>\`;

const humidity = document.createElement('div');
humidity.innerHTML = \`<div style="color: #999; font-size: 12px;">HUMIDITY</div><div style="font-weight: 500;">\${weatherData.humidity}%</div>\`;

const wind = document.createElement('div');
wind.innerHTML = \`<div style="color: #999; font-size: 12px;">WIND</div><div style="font-weight: 500;">\${weatherData.wind} mph</div>\`;

const refresh = document.createElement('div');
refresh.innerHTML = \`<div style="color: #999; font-size: 12px;">UPDATED</div><div style="font-weight: 500;">\${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>\`;

details.appendChild(highLow);
details.appendChild(humidity);
details.appendChild(wind);
details.appendChild(refresh);

const refreshBtn = document.createElement('button');
refreshBtn.textContent = 'refresh';
refreshBtn.style.cssText = 'margin-top: 16px; width: 100%; padding: 10px; border: 1px solid #e5e5e5; background: white; border-radius: 6px; font-size: 13px; cursor: pointer; transition: all 0.2s;';
refreshBtn.onmouseenter = () => refreshBtn.style.background = '#f5f5f5';
refreshBtn.onmouseleave = () => refreshBtn.style.background = 'white';
refreshBtn.onclick = () => {
  // Simulate weather update with random variations
  const newTemp = Math.round(weatherData.temp + (Math.random() - 0.5) * 4);
  const newHumidity = Math.round(weatherData.humidity + (Math.random() - 0.5) * 10);
  const newWind = Math.round(weatherData.wind + (Math.random() - 0.5) * 3);
  
  const updatedData = {
    ...weatherData,
    temp: Math.max(60, Math.min(90, newTemp)),
    humidity: Math.max(30, Math.min(90, newHumidity)),
    wind: Math.max(0, Math.min(20, newWind))
  };
  
  setData({ weatherData: updatedData });
  location.textContent = updatedData.location;
  temp.textContent = \`\${updatedData.temp}°\`;
  highLow.innerHTML = \`<div style="color: #999; font-size: 12px;">HIGH/LOW</div><div style="font-weight: 500;">\${updatedData.high}° / \${updatedData.low}°</div>\`;
  humidity.innerHTML = \`<div style="color: #999; font-size: 12px;">HUMIDITY</div><div style="font-weight: 500;">\${updatedData.humidity}%</div>\`;
  wind.innerHTML = \`<div style="color: #999; font-size: 12px;">WIND</div><div style="font-weight: 500;">\${updatedData.wind} mph</div>\`;
  refresh.innerHTML = \`<div style="color: #999; font-size: 12px;">UPDATED</div><div style="font-weight: 500;">\${new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</div>\`;
};

wrapper.appendChild(location);
wrapper.appendChild(tempDisplay);
wrapper.appendChild(details);
wrapper.appendChild(refreshBtn);
container.appendChild(wrapper);`;
  }

  // Bookmarks Widget
  if (lower.includes('bookmark') || lower.includes('link') || lower.includes('url')) {
    return `
const wrapper = document.createElement('div');
wrapper.style.cssText = 'padding: 20px; height: 100%; display: flex; flex-direction: column; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

const bookmarks = data.bookmarks || [
  { name: 'GitHub', url: 'https://github.com' },
  { name: 'Google', url: 'https://google.com' },
  { name: 'Stack Overflow', url: 'https://stackoverflow.com' }
];

const header = document.createElement('div');
header.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;';

const title = document.createElement('h3');
title.textContent = 'Quick Links';
title.style.cssText = 'font-size: 16px; font-weight: 500; margin: 0;';

const addBtn = document.createElement('button');
addBtn.textContent = '+';
addBtn.style.cssText = 'width: 28px; height: 28px; border: 1px solid #e5e5e5; background: white; border-radius: 50%; font-size: 16px; cursor: pointer; transition: all 0.2s; display: flex; align-items: center; justify-content: center;';
addBtn.onmouseenter = () => addBtn.style.background = '#f5f5f5';
addBtn.onmouseleave = () => addBtn.style.background = 'white';

header.appendChild(title);
header.appendChild(addBtn);

const list = document.createElement('div');
list.style.cssText = 'flex: 1; overflow-y: auto;';

function renderBookmarks() {
  list.innerHTML = '';
  bookmarks.forEach((bookmark, index) => {
    const item = document.createElement('div');
    item.style.cssText = 'display: flex; align-items: center; padding: 12px; border-radius: 6px; margin-bottom: 8px; transition: background 0.2s; cursor: pointer;';
    item.onmouseenter = () => item.style.background = '#f9f9f9';
    item.onmouseleave = () => item.style.background = 'transparent';

    const favicon = document.createElement('div');
    favicon.style.cssText = 'width: 16px; height: 16px; margin-right: 12px; background: #f0f0f0; border-radius: 2px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #999;';
    favicon.textContent = bookmark.name.charAt(0).toUpperCase();

    const link = document.createElement('a');
    link.href = bookmark.url;
    link.textContent = bookmark.name;
    link.style.cssText = 'flex: 1; text-decoration: none; color: #000; font-size: 14px;';
    link.target = '_blank';
    link.onclick = (e) => e.stopPropagation();

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = '×';
    deleteBtn.style.cssText = 'width: 20px; height: 20px; border: none; background: none; font-size: 16px; cursor: pointer; opacity: 0; transition: opacity 0.2s; color: #999;';
    item.onmouseenter = () => deleteBtn.style.opacity = '1';
    item.onmouseleave = () => deleteBtn.style.opacity = '0';
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      bookmarks.splice(index, 1);
      setData({ bookmarks: [...bookmarks] });
      renderBookmarks();
    };

    item.appendChild(favicon);
    item.appendChild(link);
    item.appendChild(deleteBtn);
    list.appendChild(item);
  });
}

addBtn.onclick = () => {
  const name = prompt('Bookmark name:');
  const url = prompt('URL (include https://):');
  
  if (name && url) {
    bookmarks.push({ name, url });
    setData({ bookmarks: [...bookmarks] });
    renderBookmarks();
  }
};

wrapper.appendChild(header);
wrapper.appendChild(list);
container.appendChild(wrapper);

renderBookmarks();`;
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

async function generateWithAI(prompt: string): Promise<{ code: string; title: string }> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const completion = await openai.chat.completions.create({
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: SYSTEM_PROMPT
      },
      {
        role: "user",
        content: `Generate a widget for: ${prompt}\n\nPlease respond with only the JavaScript code, no explanations or markdown.`
      }
    ],
    max_tokens: 2000,
    temperature: 0.7,
  });

  const aiCode = completion.choices[0]?.message?.content || '';
  
  // Extract title from the prompt
  const title = generateTitle(prompt);
  
  return {
    code: aiCode.trim(),
    title
  };
}
