export interface Widget {
  id: string;
  title: string;
  code: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  data?: Record<string, unknown>;
}

export interface WidgetProps {
  widget: Widget;
  onUpdate: (id: string, updates: Partial<Widget>) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
}
