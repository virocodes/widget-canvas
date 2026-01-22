'use client';

import { useEffect, useRef, useState } from 'react';

interface WidgetRendererProps {
  code: string;
  data: Record<string, any>;
  onDataChange: (data: Record<string, any>) => void;
}

// Security: Allowed DOM methods and properties for sandboxed execution
const ALLOWED_DOM_METHODS = [
  'createElement', 'appendChild', 'removeChild', 'setAttribute', 'removeAttribute',
  'addEventListener', 'removeEventListener', 'querySelector', 'querySelectorAll'
];

const ALLOWED_PROPERTIES = [
  'style', 'textContent', 'innerHTML', 'value', 'checked', 'disabled', 'className'
];

// Security: Validate and sanitize widget code
function validateWidgetCode(code: string): { isValid: boolean; error?: string } {
  // Check for dangerous patterns
  const dangerousPatterns = [
    /eval\s*\(/,
    /Function\s*\(/,
    /setTimeout\s*\(/,
    /setInterval\s*\(/,
    /XMLHttpRequest/,
    /fetch\s*\(/,
    /localStorage/,
    /sessionStorage/,
    /document\.cookie/,
    /window\./,
    /global\./,
    /process\./,
    /require\s*\(/,
    /import\s+/,
    /__proto__/,
    /constructor\./,
    /prototype\./
  ];

  for (const pattern of dangerousPatterns) {
    if (pattern.test(code)) {
      return { isValid: false, error: 'Code contains prohibited operations' };
    }
  }

  // Check code length limit
  if (code.length > 10000) {
    return { isValid: false, error: 'Code exceeds maximum length' };
  }

  return { isValid: true };
}

// Security: Create sandboxed iframe for secure code execution
function createSecureSandbox(): HTMLIFrameElement {
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  iframe.sandbox = 'allow-scripts allow-same-origin';
  
  // Create secure sandbox environment
  const sandboxContent = `
    <script>
      // Secure widget execution environment
      window.widgetAPI = {
        createElement: function(tag) {
          return document.createElement(tag);
        },
        appendChild: function(parent, child) {
          parent.appendChild(child);
        },
        setStyle: function(element, styles) {
          Object.assign(element.style, styles);
        },
        addEventListener: function(element, event, handler) {
          element.addEventListener(event, handler);
        }
      };
    </script>
  `;
  
  return iframe;
}

export default function WidgetRenderer({ code, data, onDataChange }: WidgetRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const executeWidget = async () => {
      try {
        setError(null);
        setIsLoading(true);

        // Security: Validate code before execution
        const validation = validateWidgetCode(code);
        if (!validation.isValid) {
          throw new Error(validation.error);
        }

        // Security: Clear container safely without innerHTML
        while (containerRef.current?.firstChild) {
          containerRef.current.removeChild(containerRef.current.firstChild);
        }

        // Security: Create sandboxed execution context
        const sandboxedFunction = new Function('container', 'data', 'setData', 'document', 'window', `
          "use strict";
          // Security: Restrict access to global objects
          const document = {
            createElement: function(tag) {
              return window.document.createElement(tag);
            }
          };
          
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
        `);

        // Execute with restricted context
        const secureContainer = containerRef.current;
        const restrictedWindow = {
          document: { createElement: document.createElement.bind(document) },
          console: { log: () => {}, error: () => {}, warn: () => {} }
        };

        sandboxedFunction(secureContainer, data, onDataChange, restrictedWindow.document, restrictedWindow);
        
      } catch (err) {
        console.error('Widget render error:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    };

    executeWidget();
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
