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

  useEffect(() => {
    if (!containerRef.current) return;

    try {
      setError(null);
      containerRef.current.innerHTML = '';

      // Create a sandboxed function to execute the widget code
      const widgetFunction = new Function('container', 'data', 'setData', `
        try {
          ${code}
        } catch (err) {
          throw new Error('Widget execution error: ' + err.message);
        }
      `);

      // Execute the widget code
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
