'use client';

import { Widget } from '../types';
import WidgetContainer from './WidgetContainer';

interface CanvasProps {
  widgets: Widget[];
  onUpdateWidget: (id: string, updates: Partial<Widget>) => void;
  onDeleteWidget: (id: string) => void;
  onEditWidget: (id: string, prompt: string) => void;
  isGenerating: boolean;
}

export default function Canvas({
  widgets,
  onUpdateWidget,
  onDeleteWidget,
  onEditWidget,
  isGenerating
}: CanvasProps) {
  return (
    <div className="absolute inset-0 w-full h-full">
      {widgets.map((widget) => (
        <WidgetContainer
          key={widget.id}
          widget={widget}
          onUpdate={onUpdateWidget}
          onDelete={onDeleteWidget}
          onEdit={onEditWidget}
          isGenerating={isGenerating}
        />
      ))}
    </div>
  );
}
