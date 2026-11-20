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
      className={`rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden ${
        isExpanded
          ? 'bg-white dark:bg-slate-900 border-indigo-400 dark:border-indigo-500/80 shadow-md'
          : 'bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs hover:shadow-sm'
      }`}
    >
      {/* Card Header */}
      <div className="p-5 flex items-start justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          {/* Category Tag */}
          <span className="inline-block px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900">
            {faq.category}
          </span>
          {/* Question Text */}
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
            {faq.question}
          </h3>
        </div>

        {/* Expand / Collapse Icon */}
        <div className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 bg-slate-50 dark:bg-slate-800/80">
          {isExpanded ? (
            <ChevronUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </div>
      </div>

      {/* Expanded Details Body */}
      {isExpanded && (
        <div className="px-5 pb-5 pt-1 border-t border-slate-100 dark:border-slate-800/80 space-y-4 animate-in fade-in-50 duration-150">
          {/* Answer Text */}
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {faq.answer}
          </p>

          {/* Keywords / Tags */}
          {faq.keywords && faq.keywords.length > 0 && (
            <div className="pt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
              <Tag className="w-3.5 h-3.5 text-slate-400" />
              {faq.keywords.map((kw, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[11px]"
                >
                  #{kw}
                </span>
              ))}
            </div>
          )}

          {/* Bottom Card Actions */}
          <div className="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Copied to Clipboard</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Answer</span>
                </>
              )}
            </button>

            <button
              onClick={handleAskInChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-xs transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask in Chatbot</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
