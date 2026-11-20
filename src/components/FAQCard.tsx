import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Check, MessageSquare, Tag } from 'lucide-react';
import { FAQItem } from '../types';

interface FAQCardProps {
  faq: FAQItem;
  onAskInChat: (question: string) => void;
  isInitiallyExpanded?: boolean;
}

export const FAQCard: React.FC<FAQCardProps> = ({
  faq,
  onAskInChat,
  isInitiallyExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(isInitiallyExpanded);
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(faq.answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAskInChat = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAskInChat(faq.question);
  };

  return (
    <div
      onClick={() => setIsExpanded(!isExpanded)}
      className={`rounded-xl border transition-colors cursor-pointer overflow-hidden ${
        isExpanded
          ? 'bg-white dark:bg-slate-900 border-indigo-400 dark:border-indigo-600 shadow-xs'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      <div className="p-4 flex items-start justify-between gap-3">
        <div className="space-y-1 flex-1">
          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300">
            {faq.category}
          </span>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
            {faq.question}
          </h3>
        </div>

        <div className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {faq.answer}
          </p>

          {faq.keywords && faq.keywords.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-400">
              <Tag className="w-3 h-3 text-slate-400" />
              {faq.keywords.slice(0, 4).map((kw, i) => (
                <span
                  key={i}
                  className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                >
                  #{kw}
                </span>
              ))}
            </div>
          )}

          <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800 text-xs">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-indigo-600 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              onClick={handleAskInChat}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              <MessageSquare className="w-3 h-3" />
              <span>Ask in Chat</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
