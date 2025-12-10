import React from 'react';
import { Bot, Sparkles } from 'lucide-react';

interface ConversationalResponseProps {
  message: string | null;
  resultCount: number;
  query: string;
  isLoading?: boolean;
}

const refinementSuggestions = [
  "show only the ones with people",
  "filter by brighter images",
  "find similar but with more blue",
  "show me the clearest ones",
];

export function ConversationalResponse({
  message,
  resultCount,
  query,
  isLoading
}: ConversationalResponseProps) {
  // Generate a default message if none provided
  const displayMessage = message || (
    resultCount > 0
      ? `I found ${resultCount} photos matching "${query}". You can refine your search by being more specific.`
      : `I couldn't find any photos matching "${query}". Try a different description.`
  );

  if (isLoading) {
    return (
      <div className="p-4 border-t border-border/50 bg-surface/20">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <Bot className="w-4 h-4 text-primary animate-pulse" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 border-t border-border/50 bg-surface/20">
      <div className="flex items-start gap-3">
        {/* AI Avatar */}
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
          <Bot className="w-4 h-4 text-primary" />
        </div>

        {/* Message Content */}
        <div className="flex-1 space-y-3">
          {/* Main Response */}
          <p className="text-sm text-foreground leading-relaxed">
            {displayMessage}
          </p>

          {/* Refinement Suggestions */}
          {resultCount > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Sparkles className="w-3 h-3" />
                <span>Try refining with:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {refinementSuggestions.slice(0, 3).map((suggestion, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 text-xs bg-muted/30 rounded-full text-muted-foreground hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    "{suggestion}"
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
