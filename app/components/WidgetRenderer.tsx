'use client';

import { useEffect, useRef, useState } from 'react';
import { validateWidgetCode, createSecureSandbox } from '../lib/security';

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

      // Validate widget code for security
      const validation = validateWidgetCode(code);
      if (!validation.isValid) {
        throw new Error(validation.error || 'Invalid widget code');
      }

      // Clear container safely
      while (containerRef.current.firstChild) {
        containerRef.current.removeChild(containerRef.current.firstChild);
      }

      // Execute widget code in secure sandbox
      createSecureSandbox(code, containerRef.current, data, onDataChange);
    } catch (err) {
      console.error('Widget render error:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      
      // Clear container on error
      while (containerRef.current?.firstChild) {
        containerRef.current.removeChild(containerRef.current.firstChild);
      }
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
