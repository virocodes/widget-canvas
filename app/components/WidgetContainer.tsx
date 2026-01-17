'use client';

import { useState, useRef, useEffect, MouseEvent } from 'react';
import { Widget } from '../types';
import WidgetRenderer from './WidgetRenderer';

interface WidgetContainerProps {
  widget: Widget;
  onUpdate: (id: string, updates: Partial<Widget>) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, prompt: string) => void;
  isGenerating: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

export default function WidgetContainer({
  widget,
  onUpdate,
  onDelete,
  onEdit,
  isGenerating,
  isSelected,
  onSelect
}: WidgetContainerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<string>('');
  const dragRef = useRef<{ startX: number; startY: number; startPosX: number; startPosY: number } | null>(null);
  const resizeRef = useRef<{ startX: number; startY: number; startWidth: number; startHeight: number; startPosX: number; startPosY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.widget-content') || 
        (e.target as HTMLElement).closest('.resize-handle')) return;

    e.preventDefault();
    onSelect();
    setIsDragging(true);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startPosX: widget.position.x,
      startPosY: widget.position.y,
    };
  };

  const handleResizeMouseDown = (e: MouseEvent<HTMLDivElement>, direction: string) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    setResizeDirection(direction);
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startWidth: widget.size.width,
      startHeight: widget.size.height,
      startPosX: widget.position.x,
      startPosY: widget.position.y,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      if (isDragging && dragRef.current) {
        const deltaX = e.clientX - dragRef.current.startX;
        const deltaY = e.clientY - dragRef.current.startY;

        onUpdate(widget.id, {
          position: {
            x: dragRef.current.startPosX + deltaX,
            y: dragRef.current.startPosY + deltaY,
          },
        });
      } else if (isResizing && resizeRef.current) {
        const deltaX = e.clientX - resizeRef.current.startX;
        const deltaY = e.clientY - resizeRef.current.startY;
        
        let newWidth = resizeRef.current.startWidth;
        let newHeight = resizeRef.current.startHeight;
        let newX = resizeRef.current.startPosX;
        let newY = resizeRef.current.startPosY;

        // Handle different resize directions
        if (resizeDirection.includes('e')) {
          newWidth = Math.max(200, resizeRef.current.startWidth + deltaX);
        }
        if (resizeDirection.includes('w')) {
          newWidth = Math.max(200, resizeRef.current.startWidth - deltaX);
          newX = resizeRef.current.startPosX + (resizeRef.current.startWidth - newWidth);
        }
        if (resizeDirection.includes('s')) {
          newHeight = Math.max(150, resizeRef.current.startHeight + deltaY);
        }
        if (resizeDirection.includes('n')) {
          newHeight = Math.max(150, resizeRef.current.startHeight - deltaY);
          newY = resizeRef.current.startPosY + (resizeRef.current.startHeight - newHeight);
        }

        onUpdate(widget.id, {
          position: { x: newX, y: newY },
          size: { width: newWidth, height: newHeight }
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
      setResizeDirection('');
      dragRef.current = null;
      resizeRef.current = null;
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, resizeDirection, widget.id, onUpdate]);

  const handleEdit = () => {
    if (!editPrompt.trim() || isGenerating) return;
    onEdit(widget.id, editPrompt);
    setEditPrompt('');
    setIsEditing(false);
  };

  const handleWidgetDataChange = (data: Record<string, any>) => {
    onUpdate(widget.id, { data });
  };

  return (
    <div
      ref={containerRef}
      className={`
        absolute bg-white border border-[#e5e5e5] rounded-lg overflow-hidden
        transition-shadow duration-200
        ${isDragging ? 'shadow-2xl cursor-grabbing' : 'shadow-sm hover:shadow-md'}
        ${isResizing ? 'shadow-2xl' : ''}
        ${isSelected ? 'ring-2 ring-black ring-offset-2' : ''}
      `}
      style={{
        left: widget.position.x,
        top: widget.position.y,
        width: widget.size.width,
        height: widget.size.height,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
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
        <WidgetRenderer
          code={widget.code}
          data={widget.data || {}}
          onDataChange={handleWidgetDataChange}
        />
      </div>

      {/* Resize Handles */}
      <div
        className="resize-handle absolute top-0 left-0 w-2 h-2 bg-black rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-nw-resize"
        style={{ top: '-4px', left: '-4px' }}
        onMouseDown={(e) => handleResizeMouseDown(e, 'nw')}
      />
      <div
        className="resize-handle absolute top-0 right-0 w-2 h-2 bg-black rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-ne-resize"
        style={{ top: '-4px', right: '-4px' }}
        onMouseDown={(e) => handleResizeMouseDown(e, 'ne')}
      />
      <div
        className="resize-handle absolute bottom-0 left-0 w-2 h-2 bg-black rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-sw-resize"
        style={{ bottom: '-4px', left: '-4px' }}
        onMouseDown={(e) => handleResizeMouseDown(e, 'sw')}
      />
      <div
        className="resize-handle absolute bottom-0 right-0 w-2 h-2 bg-black rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-se-resize"
        style={{ bottom: '-4px', right: '-4px' }}
        onMouseDown={(e) => handleResizeMouseDown(e, 'se')}
      />
      <div
        className="resize-handle absolute top-0 left-1/2 w-2 h-2 bg-black rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-n-resize"
        style={{ top: '-4px', transform: 'translateX(-50%)' }}
        onMouseDown={(e) => handleResizeMouseDown(e, 'n')}
      />
      <div
        className="resize-handle absolute bottom-0 left-1/2 w-2 h-2 bg-black rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-s-resize"
        style={{ bottom: '-4px', transform: 'translateX(-50%)' }}
        onMouseDown={(e) => handleResizeMouseDown(e, 's')}
      />
      <div
        className="resize-handle absolute left-0 top-1/2 w-2 h-2 bg-black rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-w-resize"
        style={{ left: '-4px', transform: 'translateY(-50%)' }}
        onMouseDown={(e) => handleResizeMouseDown(e, 'w')}
      />
      <div
        className="resize-handle absolute right-0 top-1/2 w-2 h-2 bg-black rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-e-resize"
        style={{ right: '-4px', transform: 'translateY(-50%)' }}
        onMouseDown={(e) => handleResizeMouseDown(e, 'e')}
      />
    </div>
  );
}
