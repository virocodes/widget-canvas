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
      // Clear container safely - remove all child elements instead of innerHTML
      while (containerRef.current.firstChild) {
        containerRef.current.removeChild(containerRef.current.firstChild);
      }

      // Validate and sanitize code before execution
      if (!code || typeof code !== 'string') {
        throw new Error('Invalid widget code');
      }

      // Check for dangerous patterns
      const dangerousPatterns = [
        /eval\s*\(/,
        /Function\s*\(/,
        /document\.write/,
        /innerHTML\s*=/,
        /outerHTML\s*=/,
        /localStorage\s*\./,
        /sessionStorage\s*\./,
        /window\./,
        /document\./,
        /location\./,
        /navigator\./
      ];

      for (const pattern of dangerousPatterns) {
        if (pattern.test(code)) {
          throw new Error('Code contains potentially dangerous operations');
        }
      }

      // Create a sandboxed function with limited scope
      const sandboxedCode = `
        (function(container, data, setData) {
          'use strict';
          const document = { createElement: function(tag) { 
            if (typeof tag !== 'string' || !/^[a-zA-Z][a-zA-Z0-9-]*$/.test(tag)) {
              throw new Error('Invalid tag name');
            }
            return window.document.createElement(tag); 
          }};
          const console = { 
            log: function() {}, 
            error: function() {}, 
            warn: function() {} 
          };
          
          try {
            ${code}
          } catch (err) {
            throw new Error('Widget execution error: ' + err.message);
          }
        })
      `;

      // Create and execute the sandboxed function
      const widgetFunction = new Function('return ' + sandboxedCode)();
      widgetFunction(containerRef.current, data, onDataChange);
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
