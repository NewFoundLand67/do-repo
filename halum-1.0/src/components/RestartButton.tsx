import React from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RestartButtonProps {
  onClick: () => void;
  disabled?: boolean;
}

export function RestartButton({ onClick, disabled }: RestartButtonProps) {
  return (
    <Button
      onClick={onClick}
      disabled={disabled}
      variant="outline"
      size="lg"
      className="w-full sm:w-auto min-w-[140px] h-10 text-sm"
    >
      <RotateCcw className="w-4 h-4 mr-2" />
      Restart Session
    </Button>
  );
}
