'use client';

import { useState, KeyboardEvent } from 'react';

interface CommandInputProps {
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
}

export default function CommandInput({ onGenerate, isGenerating }: CommandInputProps) {
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim() && !isGenerating) {
      onGenerate(value.trim());
      setValue('');
    }
  };

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
      <div
        className={`
          relative bg-white border transition-all duration-200
          ${isFocused ? 'border-black shadow-lg' : 'border-[#e5e5e5] shadow-sm'}
          rounded-full overflow-hidden
        `}
        style={{ width: '500px' }}
      >
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={isGenerating ? "Generating..." : "describe a widget..."}
          disabled={isGenerating}
          className="w-full px-6 py-4 text-[15px] outline-none bg-transparent disabled:opacity-50"
        />
        {isGenerating && (
          <div className="absolute right-5 top-1/2 -translate-y-1/2">
            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
      <p className="text-center text-[13px] text-[#999] mt-3">
        press enter to generate • tab to select • delete to remove • escape to deselect • ⌘n to focus
      </p>
    </div>
  );
}
