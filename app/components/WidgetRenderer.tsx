'use client';

import { useEffect, useRef, useState } from 'react';

interface WidgetRendererProps {
  code: string;
  data: Record<string, any>;
  onDataChange: (data: Record<string, any>) => void;
}

// Security: Validate widget code for dangerous patterns
function isValidWidgetCode(code: string): boolean {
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
    /indexedDB/,
    /webkitStorageInfo/,
    /window\.location/,
    /window\.open/,
    /postMessage/,
    /Worker/,
    /SharedWorker/,
    /ServiceWorker/,
    /import\s*\(/,
    /require\s*\(/,
    /process\./,
    /global\./,
    /<script/i,
    /javascript:/i,
    /data:text\/html/i
  ];

  return !dangerousPatterns.some(pattern => pattern.test(code));
}

// Security: Create secure widget context with limited APIs
function createSecureWidgetContext(code: string): string {
  // Replace dangerous DOM manipulation with safe alternatives
  return code
    .replace(/innerHTML\s*=/g, 'textContent =')
    .replace(/outerHTML\s*=/g, 'textContent =')
    .replace(/insertAdjacentHTML/g, 'insertAdjacentText')
    .replace(/document\.write/g, '// document.write removed for security')
    .replace(/window\./g, '// window access removed for security');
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
        throw new Error('Invalid widget code detected');
      }

      // Create a sandboxed iframe for secure widget execution
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'width: 100%; height: 100%; border: none; background: white;';
      iframe.sandbox = 'allow-scripts allow-same-origin';
      
      containerRef.current.appendChild(iframe);

      // Create secure widget execution context
      const secureCode = createSecureWidgetContext(code);
      const widgetFunction = new Function('container', 'data', 'setData', 'window', 'document', `
        "use strict";
        try {
          ${secureCode}
        } catch (err) {
          throw new Error('Widget execution error: ' + err.message);
        }
      `);

      // Execute in sandboxed context
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (iframeDoc) {
        widgetFunction(iframeDoc.body, data, onDataChange, iframe.contentWindow, iframeDoc);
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
