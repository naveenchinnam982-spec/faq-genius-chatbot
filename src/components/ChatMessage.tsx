import React, { useState } from 'react';
import { Bot, User, ThumbsUp, ThumbsDown, Copy, Check, Sparkles } from 'lucide-react';
import { ChatMessage as ChatMessageType } from '../types';

interface ChatMessageProps {
  message: ChatMessageType;
  onSelectSuggestion: (question: string) => void;
  onFeedback: (messageId: string, rating: 'helpful' | 'unhelpful') => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  onSelectSuggestion,
  onFeedback,
}) => {
  const [copied, setCopied] = useState(false);
  const isBot = message.sender === 'bot';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format accurate match badge per confidence threshold
  const renderBadge = () => {
    if (!isBot || !message.matchMethod) return null;

    if (message.matchMethod === 'intent') {
      if (message.matchedFAQId) {
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80">
            <Sparkles className="w-2.5 h-2.5 text-indigo-500" />
            <span>Contextual Follow-Up Answer</span>
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80">
          <Sparkles className="w-2.5 h-2.5 text-indigo-500" />
          <span>Conversational Response</span>
        </span>
      );
    }

    if (message.matchMethod === 'fallback') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
          <span>No Relevant FAQ Found</span>
        </span>
      );
    }

    const percentage = message.matchScore ? Math.round(message.matchScore * 100) : 0;

    // High Confidence: 75% - 100%
    if (percentage >= 75) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80">
          <Check className="w-2.5 h-2.5 text-emerald-600" />
          <span>✓ Verified FAQ ({percentage}% match)</span>
        </span>
      );
    }

    // Medium Confidence: 55% - 74%
    if (percentage >= 55) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/80">
          <Sparkles className="w-2.5 h-2.5 text-amber-500" />
          <span>Possible FAQ Match ({percentage}% match)</span>
        </span>
      );
    }

    // Low Confidence: Below 55%
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
        <span>No Relevant FAQ Found</span>
      </span>
    );
  };

  return (
    <div className={`flex gap-3 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {/* Bot Avatar */}
      {isBot && (
        <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs mt-0.5">
          <Bot className="w-4 h-4" />
        </div>
      )}

      {/* Message Content Container */}
      <div className={`max-w-[85%] sm:max-w-[75%] space-y-2 ${isBot ? 'text-left' : 'text-right'}`}>
        {/* Message Bubble */}
        <div
          className={`relative px-4 py-3 rounded-2xl leading-relaxed text-sm ${
            isBot
              ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-sm border border-slate-200/80 dark:border-slate-700 shadow-2xs'
              : 'bg-indigo-600 text-white rounded-tr-sm ml-auto font-medium shadow-xs'
          }`}
        >
          {/* Subtle Tag */}
          {isBot && renderBadge() && (
            <div className="mb-1.5 flex items-center">
              {renderBadge()}
            </div>
          )}

          {/* Body Text */}
          <div className="whitespace-pre-wrap">{message.text}</div>

          {/* Bottom Bar: Timestamp, Copy, and Feedback */}
          <div
            className={`mt-2 flex items-center gap-3 text-xs ${
              isBot ? 'text-slate-400 dark:text-slate-500' : 'text-indigo-200 justify-end'
            }`}
          >
            <span>{message.timestamp}</span>

            {isBot && (
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                title="Copy answer"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    <span className="text-[11px] text-emerald-500">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span className="text-[11px]">Copy</span>
                  </>
                )}
              </button>
            )}

            {isBot && (
              <div className="flex items-center gap-1 ml-auto pl-2">
                <button
                  onClick={() => onFeedback(message.id, 'helpful')}
                  title="Helpful"
                  className={`p-1 rounded transition-colors ${
                    message.feedback === 'helpful'
                      ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50'
                      : 'text-slate-400 hover:text-emerald-600'
                  }`}
                >
                  <ThumbsUp className="w-3 h-3" />
                </button>
                <button
                  onClick={() => onFeedback(message.id, 'unhelpful')}
                  title="Not helpful"
                  className={`p-1 rounded transition-colors ${
                    message.feedback === 'unhelpful'
                      ? 'text-rose-600 bg-rose-50 dark:bg-rose-950/50'
                      : 'text-slate-400 hover:text-rose-600'
                  }`}
                >
                  <ThumbsDown className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Suggested Questions Pills */}
        {isBot && message.suggestions && message.suggestions.length > 0 && (
          <div className="pt-0.5 space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Suggested questions:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {message.suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectSuggestion(suggestion)}
                  className="text-left text-xs px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200 dark:border-slate-700/60 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* User Avatar */}
      {!isBot && (
        <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shadow-xs mt-0.5">
          <User className="w-4 h-4" />
        </div>
      )}
    </div>
  );
};
