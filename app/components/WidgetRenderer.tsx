'use client';

import { useEffect, useRef, useState } from 'react';

interface WidgetRendererProps {
  code: string;
  data: Record<string, unknown>;
  onDataChange: (data: Record<string, unknown>) => void;
}

export default function WidgetRenderer({ code, data, onDataChange }: WidgetRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Reset error state asynchronously
    setTimeout(() => setError(null), 0);

    try {
      container.innerHTML = '';

      // Create a sandboxed iframe for secure widget execution
      const iframe = document.createElement('iframe');
      iframe.style.width = '100%';
      iframe.style.height = '100%';
      iframe.style.border = 'none';
      iframe.style.margin = '0';
      iframe.style.padding = '0';
      iframe.sandbox = 'allow-scripts allow-same-origin';
      
      container.appendChild(iframe);
      iframeRef.current = iframe;

      // Create secure widget code with limited API exposure
      const secureWidgetCode = `
        (function() {
          'use strict';
          
          // Limited, safe DOM API
          const container = window.document.body;
          const data = ${JSON.stringify(data)};
          
          // Secure data setter function that communicates with parent
          function setData(newData) {
            window.parent.postMessage({
              type: 'widgetDataChange',
              data: newData
            }, '*');
          }
          
          // Create minimal, safe DOM manipulation API
          const safeDOM = {
            createElement: (tag) => document.createElement(tag),
            appendChild: (parent, child) => parent.appendChild(child),
            setAttribute: (element, attr, value) => element.setAttribute(attr, value),
            addEventListener: (element, event, handler) => element.addEventListener(event, handler),
            querySelector: (selector) => document.querySelector(selector),
            querySelectorAll: (selector) => document.querySelectorAll(selector),
            innerHTML: (element, html) => {
              // Basic HTML sanitization - remove script tags and dangerous attributes
              const sanitized = html
                .replace(/<script[^>]*>.*?<\\/script>/gi, '')
                .replace(/on\\w+\\s*=\\s*["'][^"']*["']/gi, '')
                .replace(/javascript:/gi, '');
              element.innerHTML = sanitized;
            }
          };
          
          try {
            // Execute widget code with limited scope
            ${code}
          } catch (err) {
            window.parent.postMessage({
              type: 'widgetError',
              error: 'Widget execution error: ' + err.message
            }, '*');
          }
        })();
      `;

      // Load the secure widget code into the iframe
      iframe.onload = () => {
        const script = iframe.contentDocument?.createElement('script');
        if (script) {
          script.textContent = secureWidgetCode;
          iframe.contentDocument?.body.appendChild(script);
        }
      };

      // Handle messages from the iframe
      const handleMessage = (event: MessageEvent) => {
        if (event.source !== iframe.contentWindow) return;
        
        switch (event.data.type) {
          case 'widgetDataChange':
            onDataChange(event.data.data);
            break;
          case 'widgetError':
            setError(event.data.error);
            break;
        }
      };

      window.addEventListener('message', handleMessage);

      // Set iframe src to trigger onload
      iframe.src = 'about:blank';

      // Cleanup function
      return () => {
        window.removeEventListener('message', handleMessage);
        if (container?.contains(iframe)) {
          container.removeChild(iframe);
        }
      };
    } catch (err) {
      console.error('Widget render error:', err);
      setTimeout(() => setError(err instanceof Error ? err.message : 'Unknown error'), 0);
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
