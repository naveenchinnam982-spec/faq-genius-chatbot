import React, { useState, useMemo } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { FAQItem, CategoryName } from '../types';
import { FAQCard } from './FAQCard';

interface FAQExplorerProps {
  faqs: FAQItem[];
  onAskInChat: (question: string) => void;
}

export const FAQExplorer: React.FC<FAQExplorerProps> = ({ faqs, onAskInChat }) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryName>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories: CategoryName[] = [
    'All',
    'General Information',
    'Account and Registration',
    'Products and Services',
    'Payments and Billing',
    'Orders and Delivery',
    'Technical Support',
  ];

  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory =
        selectedCategory === 'All' || faq.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      return (
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q) ||
        faq.keywords.some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [faqs, selectedCategory, searchQuery]);

  return (
    <section id="categories" className="py-12 sm:py-16 bg-slate-100/50 dark:bg-slate-900/30">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-2 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <span>Knowledge Base</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            FAQ Directory
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Explore {faqs.length} preloaded answers across 6 core categories.
          </p>
        </div>

        {/* Search */}
        <div className="max-w-xl mx-auto mb-5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keywords (e.g. 'refund', 'password', 'shipping')..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-sm shadow-2xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-6">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const count =
              cat === 'All'
                ? faqs.length
                : faqs.filter((f) => f.category === cat).length;

            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{cat}</span>{' '}
                <span className="opacity-70 text-[10px]">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Result counter */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-4 px-1">
          <span>
            Showing <strong>{filteredFaqs.length}</strong> of {faqs.length} FAQs
          </span>
          {(searchQuery || selectedCategory !== 'All') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
            >
              Reset
            </button>
          )}
        </div>

        {/* FAQs List */}
        {filteredFaqs.length > 0 ? (
          <div className="space-y-3">
            {filteredFaqs.map((faq) => (
              <FAQCard
                key={faq.id}
                faq={faq}
                onAskInChat={onAskInChat}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-10 px-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
              No FAQs matched "{searchQuery}".
            </p>
            <button
              onClick={() => onAskInChat(searchQuery)}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white"
            >
              Ask Chatbot Directly
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
