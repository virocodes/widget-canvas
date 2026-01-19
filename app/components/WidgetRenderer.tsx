'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface WidgetRendererProps {
  code: string;
  data: Record<string, unknown>;
  onDataChange: (data: Record<string, unknown>) => void;
}

export default function WidgetRenderer({ code, data, onDataChange }: WidgetRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  // Memoize onDataChange to prevent unnecessary re-renders
  const stableOnDataChange = useCallback(onDataChange, []);

  useEffect(() => {
    if (!containerRef.current) return;

    // Cleanup previous widget execution
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }

    try {
      setError(null);
      containerRef.current.innerHTML = '';

      // Track timers and intervals for cleanup
      const timers: number[] = [];
      const intervals: number[] = [];

      // Override setTimeout and setInterval to track them
      const originalSetTimeout = window.setTimeout;
      const originalSetInterval = window.setInterval;
      const trackedSetTimeout = (handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
        const id = originalSetTimeout(handler, timeout, ...args);
        timers.push(id);
        return id;
      };
      const trackedSetInterval = (handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
        const id = originalSetInterval(handler, timeout, ...args);
        intervals.push(id);
        return id;
      };

      // Create a sandboxed function to execute the widget code
      const widgetFunction = new Function('container', 'data', 'setData', 'setTimeout', 'setInterval', `
        try {
          ${code}
        } catch (err) {
          throw new Error('Widget execution error: ' + err.message);
        }
      `);

      // Execute the widget code with tracked timers
      widgetFunction(containerRef.current, data, stableOnDataChange, trackedSetTimeout, trackedSetInterval);

      // Store cleanup function
      cleanupRef.current = () => {
        // Clear all tracked timers and intervals
        timers.forEach(id => clearTimeout(id));
        intervals.forEach(id => clearInterval(id));
        timers.length = 0;
        intervals.length = 0;
      };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }

    // Cleanup on unmount or when dependencies change
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, [code, data, stableOnDataChange]);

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
