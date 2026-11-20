import React, { useState, useMemo } from 'react';
import { Search, X, Filter, BookOpen, UserCheck, Package, CreditCard, Truck, LifeBuoy } from 'lucide-react';
import { FAQItem, CategoryName } from '../types';
import { FAQCard } from './FAQCard';

interface FAQExplorerProps {
  faqs: FAQItem[];
  onAskInChat: (question: string) => void;
}

export const FAQExplorer: React.FC<FAQExplorerProps> = ({ faqs, onAskInChat }) => {
  const [selectedCategory, setSelectedCategory] = useState<CategoryName>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories: { name: CategoryName; icon: React.ReactNode }[] = [
    { name: 'All', icon: <BookOpen className="w-4 h-4" /> },
    { name: 'General Information', icon: <BookOpen className="w-4 h-4" /> },
    { name: 'Account and Registration', icon: <UserCheck className="w-4 h-4" /> },
    { name: 'Products and Services', icon: <Package className="w-4 h-4" /> },
    { name: 'Payments and Billing', icon: <CreditCard className="w-4 h-4" /> },
    { name: 'Orders and Delivery', icon: <Truck className="w-4 h-4" /> },
    { name: 'Technical Support', icon: <LifeBuoy className="w-4 h-4" /> },
  ];

  // Filter FAQs based on selected category and search input
  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory =
        selectedCategory === 'All' || faq.category === selectedCategory;

      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase();
      const questionMatch = faq.question.toLowerCase().includes(q);
      const answerMatch = faq.answer.toLowerCase().includes(q);
      const keywordsMatch = faq.keywords.some((kw) => kw.toLowerCase().includes(q));

      return questionMatch || answerMatch || keywordsMatch;
    });
  }, [faqs, selectedCategory, searchQuery]);

  return (
    <section id="categories" className="py-16 sm:py-24 bg-slate-100/50 dark:bg-slate-900/40 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center space-y-3 max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800">
            <Filter className="w-3.5 h-3.5 text-indigo-500" />
            <span>Interactive Knowledge Base</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            FAQ Explorer & Category Search
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
            Browse through our verified repository of {faqs.length} frequently asked questions or filter by specific topic.
          </p>
        </div>

        {/* Search Bar & Stats */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search FAQs by keywords (e.g. 'refund', 'password', 'shipping', '2FA')..."
              className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm sm:text-base placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-10">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            const count =
              cat.name === 'All'
                ? faqs.length
                : faqs.filter((f) => f.category === cat.name).length;

            return (
              <button
                key={cat.name}
                onClick={() => setSelectedCategory(cat.name)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-150 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 scale-102'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between mb-6 px-1">
          <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
            Showing <strong className="text-slate-900 dark:text-white">{filteredFaqs.length}</strong> of{' '}
            <strong className="text-slate-900 dark:text-white">{faqs.length}</strong> FAQs
            {selectedCategory !== 'All' && ` in "${selectedCategory}"`}
            {searchQuery && ` matching "${searchQuery}"`}
          </p>

          {(searchQuery || selectedCategory !== 'All') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* FAQ Grid */}
        {filteredFaqs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {filteredFaqs.map((faq) => (
              <FAQCard
                key={faq.id}
                faq={faq}
                onAskInChat={onAskInChat}
              />
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-16 px-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-md mx-auto">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-500 flex items-center justify-center mb-4">
              <Search className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
              No FAQs Match Your Search
            </h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              We couldn't find any questions matching &ldquo;{searchQuery}&rdquo;. Try asking in the AI chatbot directly!
            </p>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
              >
                Clear Search
              </button>
              <button
                onClick={() => onAskInChat(searchQuery)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm"
              >
                Ask Chatbot
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
