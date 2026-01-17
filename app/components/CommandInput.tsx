'use client';

import { useState, KeyboardEvent } from 'react';
import { validateInput } from '../lib/security';

interface CommandInputProps {
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
}

export default function CommandInput({ onGenerate, isGenerating }: CommandInputProps) {
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && value.trim() && !isGenerating) {
      // Validate input before sending
      const validation = validateInput(value.trim());
      if (!validation.isValid) {
        setError(validation.error || 'Invalid input');
        setTimeout(() => setError(null), 3000);
        return;
      }
      
      setError(null);
      onGenerate(validation.sanitized!);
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
          className={`w-full px-6 py-4 text-[15px] outline-none bg-transparent disabled:opacity-50 ${
            error ? 'placeholder-red-500' : ''
          }`}
          maxLength={1000}
        />
        {isGenerating && (
          <div className="absolute right-5 top-1/2 -translate-y-1/2">
            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </div>
      {error && (
        <p className="text-center text-[13px] text-red-500 mt-2">
          {error}
        </p>
      )}
      <p className="text-center text-[13px] text-[#999] mt-3">
        press enter to generate
      </p>
    </div>
  );
}
