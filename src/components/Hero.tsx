import React from 'react';
import { ArrowDown, MessageSquare, Zap, BookOpen, Layers, CheckCircle2, ThumbsUp } from 'lucide-react';
import { FAQItem, ChatStats } from '../types';

interface HeroProps {
  faqs: FAQItem[];
  chatStats: ChatStats;
  onNavigate: (sectionId: string) => void;
  onSelectQuestion: (question: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ faqs, chatStats, onNavigate, onSelectQuestion }) => {
  const totalFaqsCount = faqs.length;
  const uniqueCategoriesCount = new Set(faqs.map((f) => f.category)).size;
  const liveQuestionsAnswered = totalFaqsCount + chatStats.totalQuestionsAsked;
  const totalFeedback = chatStats.helpfulCount + chatStats.unhelpfulCount;
  const satisfactionRate =
    totalFeedback > 0
      ? Math.round((chatStats.helpfulCount / totalFeedback) * 100)
      : 99;

  const quickQuestions = [
    "How can I register?",
    "What payment methods are supported?",
    "How can I track my order?",
    "What is your return policy?",
  ];

  return (
    <section id="home" className="pt-12 pb-10 sm:pt-16 sm:pb-12 text-center">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Simple Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60 mb-6">
          <Zap className="w-3.5 h-3.5 text-indigo-600" />
          <span>Intelligent NLP-Powered FAQ Assistant</span>
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight mb-4">
          Get Instant Answers with{' '}
          <span className="bg-gradient-to-r from-indigo-600 to-indigo-500 dark:from-indigo-400 dark:to-indigo-300 bg-clip-text text-transparent">
            Smart FAQ Chatbot
          </span>
        </h1>

        {/* Subheading */}
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-8 font-normal leading-relaxed">
          Ask anything and get accurate answers instantly using intelligent NLP-powered question matching.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <button
            onClick={() => onNavigate('chatbot')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all active:scale-98"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Start Chatting</span>
            <ArrowDown className="w-4 h-4" />
          </button>

          <button
            onClick={() => onNavigate('categories')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-2xs"
          >
            <BookOpen className="w-4 h-4 text-indigo-500" />
            <span>Browse All FAQs ({totalFaqsCount})</span>
          </button>
        </div>

        {/* Clean Statistics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto mb-8">
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {totalFaqsCount}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mt-0.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              <span>Total FAQs</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {uniqueCategoriesCount}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mt-0.5">
              <Layers className="w-3.5 h-3.5 text-purple-500" />
              <span>Categories</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {liveQuestionsAnswered}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mt-0.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Answered</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {satisfactionRate}%
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1 mt-0.5">
              <ThumbsUp className="w-3.5 h-3.5 text-amber-500" />
              <span>Satisfaction</span>
            </div>
          </div>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-slate-400 font-medium mr-1">Popular questions:</span>
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => {
                onSelectQuestion(q);
                onNavigate('chatbot');
              }}
              className="text-xs px-3 py-1.5 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 hover:text-indigo-600 transition-colors shadow-2xs font-medium"
            >
              {q}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
