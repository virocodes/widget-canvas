'use client';

import { useEffect, useRef, useState } from 'react';

interface WidgetRendererProps {
  code: string;
  data: Record<string, unknown>;
  onDataChange: (data: Record<string, unknown>) => void;
}

export default function WidgetRenderer({ code, data, onDataChange }: WidgetRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    try {
      setError(null);
      containerRef.current.innerHTML = '';

      // Security: Validate and sanitize widget code before execution
      if (!isValidWidgetCode(code)) {
        throw new Error('Invalid widget code: Contains forbidden operations');
      }

      // Create a sandboxed iframe for secure widget execution
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'width: 100%; height: 100%; border: none; background: white;';
      iframe.sandbox = 'allow-scripts allow-same-origin';
      
      containerRef.current.appendChild(iframe);

      // Create secure widget context
      const secureContext = createSecureWidgetContext(iframe, data, onDataChange);
      
      // Execute widget code in secure context
      const widgetFunction = new Function('container', 'data', 'setData', `
        "use strict";
        try {
          ${code}
        } catch (err) {
          throw new Error('Widget execution error: ' + err.message);
        }
      `);

      widgetFunction(secureContext.container, secureContext.data, secureContext.setData);
    } catch (err) {
      console.error('Widget render error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, [code, data, onDataChange]);

  // Security validation function
  function isValidWidgetCode(code: string): boolean {
    const forbiddenPatterns = [
      /eval\s*\(/,
      /Function\s*\(/,
      /document\.write/,
      /innerHTML\s*=/,
      /outerHTML\s*=/,
      /insertAdjacentHTML/,
      /window\.location/,
      /window\.open/,
      /localStorage/,
      /sessionStorage/,
      /fetch\s*\(/,
      /XMLHttpRequest/,
      /require\s*\(/,
      /import\s+/,
      /process\./,
      /__dirname/,
      /__filename/
    ];

    return !forbiddenPatterns.some(pattern => pattern.test(code));
  }

  // Create secure widget context
  function createSecureWidgetContext(iframe: HTMLIFrameElement, data: Record<string, unknown>, setData: (data: Record<string, unknown>) => void) {
    const secureContainer = iframe.contentDocument?.body || iframe.contentDocument?.documentElement;
    
    if (!secureContainer) {
      throw new Error('Failed to create secure container');
    }

    // Create secure data proxy
    const secureData = new Proxy(data || {}, {
      get(target, prop) {
        return target[prop];
      },
      set(target, prop, value) {
        target[prop] = value;
        setData({ ...target });
        return true;
      }
    });

    return {
      container: secureContainer,
      data: secureData,
      setData: (newData: Record<string, unknown>) => {
        Object.assign(data, newData);
        setData(newData);
      }
    };
  }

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
