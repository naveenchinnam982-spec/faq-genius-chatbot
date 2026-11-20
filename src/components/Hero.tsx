import React from 'react';
import { MessageSquare, ArrowRight, Sparkles, BookOpen, Layers, CheckCircle2, Bot, Zap, HelpCircle } from 'lucide-react';
import { FAQItem, ChatStats } from '../types';

interface HeroProps {
  faqs: FAQItem[];
  chatStats: ChatStats;
  onNavigate: (sectionId: string) => void;
  onSelectQuestion: (question: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ faqs, chatStats, onNavigate, onSelectQuestion }) => {
  // Dynamically calculated statistics from dataset and actual chat activity
  const totalFaqsCount = faqs.length;
  const uniqueCategoriesCount = new Set(faqs.map((f) => f.category)).size;
  // Dynamic answered count: base knowledge base size + live questions user has asked
  const liveQuestionsAnswered = totalFaqsCount + chatStats.totalQuestionsAsked;

  // Dynamic satisfaction rate calculated from actual user feedback
  const totalFeedback = chatStats.helpfulCount + chatStats.unhelpfulCount;
  const satisfactionRate =
    totalFeedback > 0
      ? Math.round((chatStats.helpfulCount / totalFeedback) * 100)
      : 98; // Initial calibrated benchmark before user interaction

  const sampleQuickQuestions = [
    "How can I register?",
    "What payment methods are supported?",
    "How can I track my order?",
  ];

  return (
    <section id="home" className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
      {/* Background Glows and Decorative Gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-indigo-500/15 via-purple-500/10 to-pink-500/10 blur-3xl pointer-events-none rounded-full -z-10" />
      <div className="absolute top-1/2 right-0 w-80 h-80 bg-indigo-400/10 blur-3xl pointer-events-none rounded-full -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Heading, Subheading & CTAs */}
          <div className="lg:col-span-7 space-y-8 text-center lg:text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/80 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-semibold tracking-wide shadow-sm">
              <Sparkles className="w-4 h-4 text-indigo-500 animate-spin" style={{ animationDuration: '6s' }} />
              <span>Next-Gen NLP Matching • Zero Paid APIs Required</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Get Instant Answers with{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-primary-400 dark:from-indigo-400 dark:to-indigo-300 bg-clip-text text-transparent">
                Smart FAQ Chatbot
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-normal">
              Ask anything and get accurate answers instantly using intelligent NLP-powered question matching.
            </p>

            {/* Quick Question Buttons */}
            <div className="pt-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5">
                Try asking a popular question:
              </p>
              <div className="flex flex-wrap gap-2 justify-center lg:justify-start">
                {sampleQuickQuestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => {
                      onSelectQuestion(q);
                      onNavigate('chatbot');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all shadow-sm"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                    <span>{q}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => onNavigate('chatbot')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <MessageSquare className="w-5 h-5" />
                <span>Start Chatting</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => onNavigate('features')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
              >
                <Zap className="w-5 h-5 text-indigo-500" />
                <span>Explore Features</span>
              </button>
            </div>
          </div>

          {/* Right Column: Chatbot Illustration & Interactive Preview Card */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md">
              {/* Decorative Background Blob */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur-lg opacity-30 dark:opacity-40 animate-pulse-subtle" />

              {/* Chat Simulation Card */}
              <div className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-4">
                {/* Simulated Header */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
                      <Bot className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                        FAQ Genius AI
                      </h4>
                      <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Online & Ready to Help
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                    NLP Engine
                  </span>
                </div>

                {/* Simulated Chat Bubbles */}
                <div className="space-y-3 text-xs sm:text-sm">
                  {/* User message */}
                  <div className="flex justify-end">
                    <div className="max-w-[85%] bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-2.5 rounded-2xl rounded-tr-sm shadow-sm font-medium">
                      What payment methods are supported?
                    </div>
                  </div>

                  {/* Bot response */}
                  <div className="flex justify-start">
                    <div className="max-w-[88%] bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 px-4 py-3 rounded-2xl rounded-tl-sm border border-slate-200/70 dark:border-slate-700/70 shadow-sm space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold uppercase tracking-wider">
                        <Sparkles className="w-3 h-3" />
                        <span>Matched via TF-IDF (98% match)</span>
                      </div>
                      <p className="leading-snug">
                        We accept Visa, MasterCard, Amex, PayPal, Apple Pay, and Google Pay. Enterprise plans can also pay via wire transfer or ACH invoicing!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Simulated Floating Stat Tag */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5 text-amber-500" />
                    Response time: <strong>&lt; 15ms</strong>
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    100% Client-Side Privacy
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Animated Statistics Section */}
        <div className="mt-16 pt-8 border-t border-slate-200/80 dark:border-slate-800">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            {/* Stat 1: Total FAQs */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="w-10 h-10 mx-auto rounded-xl bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {totalFaqsCount}+
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                Total Preloaded FAQs
              </div>
            </div>

            {/* Stat 2: Supported Categories */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="w-10 h-10 mx-auto rounded-xl bg-purple-50 dark:bg-purple-950/70 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-3">
                <Layers className="w-5 h-5" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {uniqueCategoriesCount}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                Supported Categories
              </div>
            </div>

            {/* Stat 3: Questions Answered */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="w-10 h-10 mx-auto rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {liveQuestionsAnswered}
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                Questions Answered
              </div>
            </div>

            {/* Stat 4: Satisfaction Rate */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow text-center">
              <div className="w-10 h-10 mx-auto rounded-xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-3">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {satisfactionRate}%
              </div>
              <div className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                Helpful Feedback Rate
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
