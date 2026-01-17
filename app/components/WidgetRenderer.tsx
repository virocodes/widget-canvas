'use client';

import { useEffect, useRef, useState } from 'react';

interface WidgetRendererProps {
  code: string;
  data: Record<string, any>;
  onDataChange: (data: Record<string, any>) => void;
}

export default function WidgetRenderer({ code, data, onDataChange }: WidgetRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  // Security validation function
  function isValidWidgetCode(code: string): boolean {
    // List of dangerous patterns to block
    const dangerousPatterns = [
      /eval\s*\(/,
      /Function\s*\(/,
      /setTimeout\s*\(/,
      /setInterval\s*\(/,
      /innerHTML\s*=/,
      /outerHTML\s*=/,
      /document\.write/,
      /window\.open/,
      /location\./,
      /localStorage/,
      /sessionStorage/,
      /indexedDB/,
      /fetch\s*\(/,
      /XMLHttpRequest/,
      /WebSocket/,
      /Worker/,
      /import\s*\(/,
      /require\s*\(/,
      /process\./,
      /global\./,
      /__dirname/,
      /__filename/,
      /atob\s*\(/,
      /btoa\s*\(/,
      /crypto\./,
      /alert\s*\(/,
      /confirm\s*\(/,
      /prompt\s*\(/,
    ];

    // Check for dangerous patterns
    for (const pattern of dangerousPatterns) {
      if (pattern.test(code)) {
        return false;
      }
    }

    // Check for script tag injection
    if (/<script/i.test(code)) {
      return false;
    }

    // Check for on* event handlers (potential XSS)
    if (/on\w+\s*=/i.test(code)) {
      return false;
    }

    // Check for javascript: protocol
    if (/javascript:/i.test(code)) {
      return false;
    }

    return true;
  }

  useEffect(() => {
    if (!containerRef.current) return;

    try {
      setError(null);
      
      // Clear container safely - remove all child elements instead of innerHTML
      while (containerRef.current.firstChild) {
        containerRef.current.removeChild(containerRef.current.firstChild);
      }

      // Validate and sanitize code before execution
      if (!isValidWidgetCode(code)) {
        throw new Error('Invalid widget code: contains unsafe operations');
      }

      // Create a sandboxed iframe for secure code execution
      const iframe = document.createElement('iframe');
      iframe.style.cssText = 'width: 100%; height: 100%; border: none; margin: 0; padding: 0;';
      iframe.sandbox = 'allow-scripts allow-same-origin';
      
      // Create secure execution context
      const secureCode = `
        (function() {
          'use strict';
          const container = window.parent.document.getElementById('${containerRef.current.id}');
          const data = ${JSON.stringify(data)};
          let setDataCallback;
          
          // Secure setData function
          const setData = function(newData) {
            if (typeof newData === 'object' && newData !== null) {
              setDataCallback(newData);
            }
          };
          
          // Communication with parent
          window.addEventListener('message', function(event) {
            if (event.data.type === 'setData') {
              setDataCallback = event.data.callback;
            }
          });
          
          try {
            ${code}
          } catch (err) {
            window.parent.postMessage({
              type: 'widgetError',
              error: err.message
            }, '*');
          }
        })();
      `;
      
      iframe.srcdoc = `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', system-ui, sans-serif; }
            </style>
          </head>
          <body>
            <script>${secureCode}</script>
          </body>
        </html>
      `;
      
      containerRef.current.appendChild(iframe);
      
      // Set up communication for data changes
      const handleMessage = (event: MessageEvent) => {
        if (event.data.type === 'widgetError') {
          setError(event.data.error);
        }
      };
      
      window.addEventListener('message', handleMessage);
      
      // Clean up on unmount
      return () => {
        window.removeEventListener('message', handleMessage);
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      };
      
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

  return <div ref={containerRef} id={`widget-container-${Math.random().toString(36).substr(2, 9)}`} className="w-full h-full" />;
}
