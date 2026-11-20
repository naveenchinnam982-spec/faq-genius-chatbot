import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Trash2, Download, Sparkles, RefreshCw, MessageSquare } from 'lucide-react';
import { ChatMessage as ChatMessageType } from '../types';
import { ChatMessage } from './ChatMessage';

interface ChatbotProps {
  messages: ChatMessageType[];
  isTyping: boolean;
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  onFeedback: (messageId: string, rating: 'helpful' | 'unhelpful') => void;
  initialQuestion?: string;
  onClearInitialQuestion?: () => void;
}

export const Chatbot: React.FC<ChatbotProps> = ({
  messages,
  isTyping,
  onSendMessage,
  onClearChat,
  onFeedback,
  initialQuestion,
  onClearInitialQuestion,
}) => {
  const [inputText, setInputText] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // If an initial question was passed from hero or elsewhere, set it in input
  useEffect(() => {
    if (initialQuestion) {
      setInputText(initialQuestion);
      inputRef.current?.focus();
      if (onClearInitialQuestion) {
        onClearInitialQuestion();
      }
    }
  }, [initialQuestion, onClearInitialQuestion]);

  // Auto-scroll to bottom whenever messages or typing state changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isTyping) return;
    onSendMessage(inputText);
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSuggestionClick = (questionText: string) => {
    onSendMessage(questionText);
    setInputText('');
  };

  const handleExportTranscript = () => {
    const transcriptText = messages
      .map(
        (m) =>
          `[${m.timestamp}] ${m.sender === 'user' ? 'User' : 'FAQ Genius Bot'}:\n${m.text}\n`
      )
      .join('\n');

    const blob = new Blob([transcriptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `faq-genius-transcript-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const quickPrompts = [
    "How can I register?",
    "What payment methods are supported?",
    "How can I track my order?",
    "What is your return policy?",
    "Troubleshoot login issues",
  ];

  return (
    <section id="chatbot" className="py-16 sm:py-20 relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Interactive NLP Chatbot</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            Ask FAQ Genius Anything
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
            Experience real-time natural language query processing powered by TF-IDF, Cosine Similarity, and Fuzzy text matching.
          </p>
        </div>

        {/* Chatbot Window Container */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col h-[650px] sm:h-[700px]">
          {/* Chatbot Top Bar */}
          <div className="px-5 py-4 bg-slate-50/90 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-600/30">
                <Bot className="w-6 h-6" />
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-800" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                    FAQ Genius Assistant
                  </h3>
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                    Client NLP v1.0
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Instant responses • 48 Knowledge Items Active
                </p>
              </div>
            </div>

            {/* Top Bar Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={handleExportTranscript}
                title="Download conversation transcript"
                className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
              >
                <Download className="w-4 h-4" />
              </button>

              {confirmClear ? (
                <div className="flex items-center gap-1 bg-rose-50 dark:bg-rose-950/80 p-1 rounded-xl border border-rose-200 dark:border-rose-900 text-xs">
                  <span className="px-2 font-medium text-rose-700 dark:text-rose-300">Clear chat?</span>
                  <button
                    onClick={() => {
                      onClearChat();
                      setConfirmClear(false);
                    }}
                    className="px-2 py-1 rounded-lg bg-rose-600 text-white font-bold hover:bg-rose-700 transition-colors"
                  >
                    Yes
                  </button>
                  <button
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmClear(true)}
                  title="Clear chat history"
                  className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Chat Messages Scrollable Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                onSelectSuggestion={handleSuggestionClick}
                onFeedback={onFeedback}
              />
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex gap-3 sm:gap-4 justify-start items-center">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-sm">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 shadow-sm">
                  <span className="text-xs text-slate-500 dark:text-slate-400 mr-1 font-medium">
                    Computing vector similarity
                  </span>
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggested Prompts Bar */}
          <div className="px-4 py-2.5 bg-slate-50/80 dark:bg-slate-850 border-t border-slate-100 dark:border-slate-800/80 overflow-x-auto scrollbar-none flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 whitespace-nowrap uppercase tracking-wider flex items-center gap-1">
              <MessageSquare className="w-3 h-3 text-indigo-500" />
              Quick:
            </span>
            {quickPrompts.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(q)}
                className="whitespace-nowrap text-xs px-2.5 py-1 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:text-indigo-600 transition-colors shadow-2xs font-medium"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Submission Form */}
          <form
            onSubmit={handleSubmit}
            className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 sm:gap-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question (e.g. 'How do I create an account?', 'Can I pay with PayPal?')..."
              className="flex-1 px-4 py-3 text-sm sm:text-base rounded-xl bg-slate-50 dark:bg-slate-800/90 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
              maxLength={250}
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isTyping}
              className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 active:scale-95 flex-shrink-0"
              aria-label="Send question"
            >
              {isTyping ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
