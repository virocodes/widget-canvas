'use client';

import { Widget } from '../types';
import WidgetContainer from './WidgetContainer';

interface CanvasProps {
  widgets: Widget[];
  onUpdateWidget: (id: string, updates: Partial<Widget>) => void;
  onDeleteWidget: (id: string) => void;
  onEditWidget: (id: string, prompt: string) => void;
  isGenerating: boolean;
  selectedWidgetId: string | null;
  onSelectWidget: (id: string | null) => void;
}

export default function Canvas({
  widgets,
  onUpdateWidget,
  onDeleteWidget,
  onEditWidget,
  isGenerating,
  selectedWidgetId,
  onSelectWidget
}: CanvasProps) {
  return (
    <div 
      className="absolute inset-0 w-full h-full"
      onClick={() => onSelectWidget(null)}
    >
      {widgets.map((widget) => (
        <WidgetContainer
          key={widget.id}
          widget={widget}
          onUpdate={onUpdateWidget}
          onDelete={onDeleteWidget}
          onEdit={onEditWidget}
          isGenerating={isGenerating}
          isSelected={selectedWidgetId === widget.id}
          onSelect={() => onSelectWidget(widget.id)}
        />
      ))}
    </div>
  );
}
