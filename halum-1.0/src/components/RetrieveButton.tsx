import React from 'react';
import { Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RetrieveButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  progress?: { current: number; total: number } | null;
}

export function RetrieveButton({ onClick, disabled, isLoading, progress }: RetrieveButtonProps) {
  const getButtonText = () => {
    if (isLoading && progress) {
      return `Processing... (${progress.current}/${progress.total})`;
    }
    if (isLoading) {
      return 'Searching...';
    }
    return 'Retrieve';
  };

  return (
    <Button
      onClick={onClick}
      disabled={disabled || isLoading}
      size="lg"
      className="w-full sm:w-auto min-w-[160px] h-12 text-base font-medium"
    >
      {isLoading ? (
        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
      ) : (
        <Search className="w-5 h-5 mr-2" />
      )}
      {getButtonText()}
    </Button>
  );
}
