'use client';

import { useEffect, useRef, useState } from 'react';

interface WidgetRendererProps {
  code: string;
  data: Record<string, any>;
  onDataChange: (data: Record<string, any>) => void;
}

// Secure widget implementations - whitelist approach
const SECURE_WIDGETS: Record<string, (container: HTMLElement, data: any, setData: (data: any) => void) => void> = {
  'todo': (container, data, setData) => {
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
      todos.forEach((todo: any, index: number) => {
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
        text.style.cssText = `flex: 1; font-size: 14px; ${todo.done ? 'text-decoration: line-through; opacity: 0.5;' : ''}`;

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
    render();
  },

  'notes': (container, data, setData) => {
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
    container.appendChild(wrapper);
  },

  'counter': (container, data, setData) => {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'padding: 24px; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

    let count = data.count || 0;

    const display = document.createElement('div');
    display.textContent = String(count);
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
      display.textContent = String(count);
      setData({ count });
    };

    const incrementBtn = document.createElement('button');
    incrementBtn.textContent = '+';
    incrementBtn.style.cssText = 'width: 60px; height: 60px; border: 1px solid #e5e5e5; background: white; border-radius: 50%; font-size: 24px; cursor: pointer; transition: all 0.2s;';
    incrementBtn.onmouseenter = () => { incrementBtn.style.background = '#f5f5f5'; incrementBtn.style.transform = 'scale(1.05)'; };
    incrementBtn.onmouseleave = () => { incrementBtn.style.background = 'white'; incrementBtn.style.transform = 'scale(1)'; };
    incrementBtn.onclick = () => {
      count++;
      display.textContent = String(count);
      setData({ count });
    };

    const resetBtn = document.createElement('button');
    resetBtn.textContent = 'reset';
    resetBtn.style.cssText = 'margin-top: 24px; padding: 10px 24px; border: 1px solid #e5e5e5; background: white; border-radius: 20px; font-size: 13px; cursor: pointer; transition: all 0.2s;';
    resetBtn.onmouseenter = () => { resetBtn.style.background = '#f5f5f5'; };
    resetBtn.onmouseleave = () => { resetBtn.style.background = 'white'; };
    resetBtn.onclick = () => {
      count = 0;
      display.textContent = String(count);
      setData({ count });
    };

    btnContainer.appendChild(decrementBtn);
    btnContainer.appendChild(incrementBtn);

    wrapper.appendChild(display);
    wrapper.appendChild(btnContainer);
    wrapper.appendChild(resetBtn);
    container.appendChild(wrapper);
  },

  'timer': (container, data, setData) => {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'padding: 24px; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

    let seconds = 0;
    let interval: NodeJS.Timeout | null = null;

    const display = document.createElement('div');
    display.style.cssText = 'font-size: 48px; font-weight: 300; margin-bottom: 32px; font-variant-numeric: tabular-nums;';

    function formatTime(secs: number) {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
    container.appendChild(wrapper);
  },

  'calculator': (container, data, setData) => {
    const wrapper = document.createElement('div');
    wrapper.style.cssText = 'padding: 20px; height: 100%; display: flex; flex-direction: column; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

    let display = '0';
    let currentValue = 0;
    let operator: string | null = null;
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
        button.style.cssText = `padding: 20px; border: 1px solid #e5e5e5; background: ${['÷','×','−','+','='].includes(btn) ? '#000' : 'white'}; color: ${['÷','×','−','+','='].includes(btn) ? 'white' : '#000'}; border-radius: 8px; font-size: 18px; cursor: pointer; transition: all 0.15s;`;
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
    container.appendChild(wrapper);
  }
};

// Detect widget type from code (simple pattern matching)
function detectWidgetType(code: string): string | null {
  const lowerCode = code.toLowerCase();
  
  if (lowerCode.includes('todo') || lowerCode.includes('task')) return 'todo';
  if (lowerCode.includes('note') || lowerCode.includes('textarea')) return 'notes';
  if (lowerCode.includes('counter') || lowerCode.includes('count')) return 'counter';
  if (lowerCode.includes('timer') || lowerCode.includes('stopwatch') || lowerCode.includes('setinterval')) return 'timer';
  if (lowerCode.includes('calculator') || lowerCode.includes('calc')) return 'calculator';
  
  return null;
}

export default function WidgetRenderer({ code, data, onDataChange }: WidgetRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    try {
      setError(null);
      containerRef.current.innerHTML = '';

      // Detect widget type and use secure implementation
      const widgetType = detectWidgetType(code);
      
      if (widgetType && SECURE_WIDGETS[widgetType]) {
        // Use secure, pre-vetted widget implementation
        SECURE_WIDGETS[widgetType](containerRef.current, data, onDataChange);
      } else {
        // Fallback to safe default widget
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'padding: 24px; height: 100%; display: flex; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", system-ui, sans-serif;';

        const text = document.createElement('div');
        text.textContent = 'Secure widget ready';
        text.style.cssText = 'font-size: 18px; color: #999;';

        wrapper.appendChild(text);
        containerRef.current.appendChild(wrapper);
      }
    } catch (err) {
      console.error('Widget render error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, [code, data, onDataChange]);

  if (error) {
    return (
      <div className="p-4 text-[13px] text-red-600">
        <p className="font-medium mb-1">Error rendering widget:</p>
        <p className="text-[12px] opacity-80">{error}</p>
      </div>
    );
  }

  return <div ref={containerRef} className="w-full h-full" />;
}
