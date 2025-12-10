import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';

const PLACEHOLDER_PHRASES = [
  "Show me photos of a sunset over mountains",
  "Find pictures with people smiling",
  "Photos of dogs playing outside",
  "Images with blue sky and clouds",
  "Pictures from the beach",
  "Find photos with cars",
  "Show me nature landscapes",
];

interface QueryInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
}

export function QueryInput({ value, onChange, onSubmit, disabled }: QueryInputProps) {
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [fadeOpacity, setFadeOpacity] = useState(1);

  // Rotating placeholder animation
  useEffect(() => {
    const interval = setInterval(() => {
      setFadeOpacity(0);
      setTimeout(() => {
        setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDER_PHRASES.length);
        setFadeOpacity(1);
      }, 200);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !disabled && value.trim()) {
      onSubmit();
    }
  };

  return (
    <div className="w-full relative">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        className="h-14 text-base pr-4 bg-surface/50 border-border/50 focus:border-primary"
        placeholder=""
      />

      {/* Custom fading placeholder */}
      {!value && (
        <div
          className="absolute inset-0 flex items-center px-3 pointer-events-none text-muted-foreground transition-opacity duration-200"
          style={{ opacity: fadeOpacity }}
        >
          {PLACEHOLDER_PHRASES[placeholderIndex]}
        </div>
      )}
    </div>
  );
}
