import React, { useState } from 'react';
import { Bot, User, ThumbsUp, ThumbsDown, Copy, Check, Sparkles, AlertCircle, HelpCircle } from 'lucide-react';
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

  // Format match badge text & style
  const renderBadge = () => {
    if (!isBot || !message.matchMethod) return null;

    if (message.matchMethod === 'fallback') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-800">
          <AlertCircle className="w-3 h-3" />
          <span>Low Similarity Fallback</span>
        </span>
      );
    }

    if (message.matchMethod === 'intent') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-400 border border-purple-200/80 dark:border-purple-800">
          <Sparkles className="w-3 h-3" />
          <span>Intent Recognized</span>
        </span>
      );
    }

    const percentage = message.matchScore ? Math.round(message.matchScore * 100) : 95;
    const label = message.matchMethod === 'exact' ? 'Exact Match' : `${message.matchMethod.toUpperCase()} (${percentage}%)`;

    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-400 border border-indigo-200/80 dark:border-indigo-800">
        <Sparkles className="w-3 h-3 text-indigo-500" />
        <span>{label}</span>
      </span>
    );
  };

  return (
    <div className={`flex gap-3 sm:gap-4 ${isBot ? 'justify-start' : 'justify-end'} group`}>
      {/* Bot Avatar */}
      {isBot && (
        <div className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/20 mt-1">
          <Bot className="w-5 h-5" />
        </div>
      )}

      {/* Message Content Container */}
      <div className={`max-w-[85%] sm:max-w-[78%] space-y-2 ${isBot ? 'text-left' : 'text-right'}`}>
        {/* Message Bubble */}
        <div
          className={`relative px-4 py-3 sm:px-5 sm:py-3.5 rounded-2xl shadow-sm leading-relaxed text-sm sm:text-base ${
            isBot
              ? 'bg-white dark:bg-slate-800/95 text-slate-800 dark:text-slate-100 rounded-tl-sm border border-slate-200 dark:border-slate-700/80'
              : 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-sm ml-auto font-medium'
          }`}
        >
          {/* Top metadata for Bot: Match Tag */}
          {isBot && renderBadge() && (
            <div className="mb-2 flex items-center gap-2">
              {renderBadge()}
            </div>
          )}

          {/* Body Text */}
          <div className="whitespace-pre-wrap">{message.text}</div>

          {/* Bottom Bar: Timestamp and Actions */}
          <div
            className={`mt-2.5 flex items-center gap-3 text-xs ${
              isBot ? 'text-slate-400 dark:text-slate-500' : 'text-indigo-200 justify-end'
            }`}
          >
            <span>{message.timestamp}</span>

            {/* Copy button for bot response */}
            {isBot && (
              <button
                onClick={handleCopy}
                title="Copy answer"
                className="inline-flex items-center gap-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-[11px] text-emerald-500 font-medium">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Copy</span>
                  </>
                )}
              </button>
            )}

            {/* Helpful / Not Helpful Feedback */}
            {isBot && (
              <div className="flex items-center gap-1.5 ml-auto pl-2 border-l border-slate-200 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:inline">Helpful?</span>
                <button
                  onClick={() => onFeedback(message.id, 'helpful')}
                  title="Mark as helpful"
                  className={`p-1 rounded transition-colors ${
                    message.feedback === 'helpful'
                      ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60'
                      : 'text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onFeedback(message.id, 'unhelpful')}
                  title="Mark as not helpful"
                  className={`p-1 rounded transition-colors ${
                    message.feedback === 'unhelpful'
                      ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/60'
                      : 'text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Suggested Questions Pills (If Provided) */}
        {isBot && message.suggestions && message.suggestions.length > 0 && (
          <div className="pt-1 space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <HelpCircle className="w-3 h-3 text-indigo-500" />
              <span>Suggested Related Questions:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {message.suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectSuggestion(suggestion)}
                  className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 hover:border-indigo-400 transition-all font-medium"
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
        <div className="flex-shrink-0 w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-sm mt-1">
          <User className="w-5 h-5" />
        </div>
      )}
    </div>
  );
};
