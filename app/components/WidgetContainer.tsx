'use client';

import { useState, useRef, useEffect, MouseEvent } from 'react';
import { Widget } from '../types';
import WidgetRenderer from './WidgetRenderer';
import ErrorBoundary from './ErrorBoundary';

interface WidgetContainerProps {
  widget: Widget;
  onUpdate: (id: string, updates: Partial<Widget>) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, prompt: string) => void;
  isGenerating: boolean;
}

export default function WidgetContainer({
  widget,
  onUpdate,
  onDelete,
  onEdit,
  isGenerating
}: WidgetContainerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const dragRef = useRef<{ startX: number; startY: number; startPosX: number; startPosY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.widget-content')) return;

    e.preventDefault();
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startPosX: widget.position.x,
      startPosY: widget.position.y,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      if (!isDragging || !dragRef.current) return;

      const deltaX = e.clientX - dragRef.current.startX;
      const deltaY = e.clientY - dragRef.current.startY;

      onUpdate(widget.id, {
        position: {
          x: dragRef.current.startPosX + deltaX,
          y: dragRef.current.startPosY + deltaY,
        },
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      dragRef.current = null;
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, widget.id, onUpdate]);

  const handleEdit = () => {
    if (!editPrompt.trim() || isGenerating) return;
    onEdit(widget.id, editPrompt);
    setEditPrompt('');
    setIsEditing(false);
  };

  const handleWidgetDataChange = (data: Record<string, unknown>) => {
    onUpdate(widget.id, { data });
  };

  return (
    <div
      ref={containerRef}
      className={`
        absolute bg-white border border-[#e5e5e5] rounded-lg overflow-hidden
        transition-shadow duration-200
        ${isDragging ? 'shadow-2xl cursor-grabbing' : 'shadow-sm hover:shadow-md'}
      `}
      style={{
        left: widget.position.x,
        top: widget.position.y,
        width: widget.size.width,
        height: widget.size.height,
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-4 py-3 border-b border-[#e5e5e5] bg-white cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
      >
        <h3 className="text-[14px] font-medium truncate">{widget.title}</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="text-[13px] px-3 py-1 hover:bg-[#f5f5f5] rounded-md transition-colors"
            disabled={isGenerating}
          >
            {isEditing ? 'cancel' : 'edit'}
          </button>
          <button
            onClick={() => onDelete(widget.id)}
            className="text-[13px] px-3 py-1 hover:bg-[#f5f5f5] rounded-md transition-colors"
          >
            ×
          </button>
        </div>
      </div>

      {/* Edit Panel */}
      {isEditing && (
        <div className="px-4 py-3 border-b border-[#e5e5e5] bg-[#fafafa]">
          <input
            type="text"
            value={editPrompt}
            onChange={(e) => setEditPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleEdit()}
            placeholder="describe changes..."
            className="w-full px-3 py-2 text-[13px] border border-[#e5e5e5] rounded-md outline-none focus:border-black"
            autoFocus
          />
          <button
            onClick={handleEdit}
            disabled={!editPrompt.trim() || isGenerating}
            className="mt-2 w-full px-3 py-2 text-[13px] bg-black text-white rounded-md hover:bg-[#333] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isGenerating ? 'updating...' : 'update widget'}
          </button>
        </div>
      )}

      {/* Widget Content */}
      <div className="widget-content h-[calc(100%-53px)] overflow-auto">
        <ErrorBoundary>
          <WidgetRenderer
            code={widget.code}
            data={widget.data || {}}
            onDataChange={handleWidgetDataChange}
          />
        </ErrorBoundary>
      </div>
    </div>
  );
}
