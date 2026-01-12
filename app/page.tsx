'use client';

import { useState, useEffect } from 'react';
import Canvas from './components/Canvas';
import CommandInput from './components/CommandInput';
import { Widget } from './types';

export default function Home() {
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Load widgets from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('widgets');
    if (stored) {
      try {
        setWidgets(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to load widgets:', e);
      }
    }
  }, []);

  // Save widgets to localStorage whenever they change
  useEffect(() => {
    if (widgets.length > 0 || localStorage.getItem('widgets')) {
      localStorage.setItem('widgets', JSON.stringify(widgets));
    }
  }, [widgets]);

  const handleGenerate = async (prompt: string) => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      if (!response.ok) throw new Error('Failed to generate widget');

      const { code, title } = await response.json();

      const newWidget: Widget = {
        id: `widget-${Date.now()}`,
        title,
        code,
        position: {
          x: Math.random() * (window.innerWidth - 400) + 50,
          y: Math.random() * (window.innerHeight - 300) + 50
        },
        size: { width: 320, height: 400 },
        data: {},
      };

      setWidgets([...widgets, newWidget]);
    } catch (error) {
      console.error('Error generating widget:', error);
      alert('Failed to generate widget. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateWidget = (id: string, updates: Partial<Widget>) => {
    setWidgets(widgets.map(w => w.id === id ? { ...w, ...updates } : w));
  };

  const handleDeleteWidget = (id: string) => {
    setWidgets(widgets.filter(w => w.id !== id));
  };

  const handleEditWidget = async (id: string, editPrompt: string) => {
    setIsGenerating(true);
    const widget = widgets.find(w => w.id === id);
    if (!widget) return;

    try {
      const response = await fetch('/api/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: widget.code,
          prompt: editPrompt,
          title: widget.title,
        }),
      });

      if (!response.ok) throw new Error('Failed to edit widget');

      const { code, title } = await response.json();

      setWidgets(widgets.map(w =>
        w.id === id ? { ...w, code, title } : w
      ));
    } catch (error) {
      console.error('Error editing widget:', error);
      alert('Failed to edit widget. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      <Canvas
        widgets={widgets}
        onUpdateWidget={handleUpdateWidget}
        onDeleteWidget={handleDeleteWidget}
        onEditWidget={handleEditWidget}
        isGenerating={isGenerating}
      />
      <CommandInput
        onGenerate={handleGenerate}
        isGenerating={isGenerating}
      />
    </main>
  );
}
