import React from 'react';
import { Cpu, ShieldCheck, Database, Search, Zap, Layers, Sparkles, Sliders } from 'lucide-react';

export const Features: React.FC = () => {
  const featureList = [
    {
      icon: <Cpu className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      title: "6-Stage NLP Pipeline",
      description:
        "Raw questions undergo lowercasing, punctuation stripping, tokenization, stop-word elimination, morphological normalization/stemming, and keyword extraction.",
      badge: "Text Cleaning",
    },
    {
      icon: <Database className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      title: "TF-IDF Vectorization",
      description:
        "Computes term frequencies and smooth inverse document frequency weights across the entire FAQ corpus to prioritize meaningful domain vocabulary.",
      badge: "Semantic Math",
    },
    {
      icon: <Layers className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      title: "Cosine Similarity",
      description:
        "Calculates directional cosine angles between L2-normalized sparse vector embeddings to measure semantic alignment in multi-dimensional space.",
      badge: "Vector Math",
    },
    {
      icon: <Search className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      title: "Fuse.js Fuzzy Matching",
      description:
        "Bitap algorithm evaluates Levenshtein distance, enabling the chatbot to effortlessly understand typos, phonetic misspellings, and transposition errors.",
      badge: "Typo Resilient",
    },
    {
      icon: <Sparkles className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      title: "Intent Recognition",
      description:
        "Detects conversational intents like greetings, identity queries, gratitude, farewells, help commands, and handles out-of-domain queries gracefully.",
      badge: "Conversational AI",
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      title: "Zero API Keys & High Privacy",
      description:
        "100% client-side execution. No expensive OpenAI/Anthropic subscription tokens, zero cloud tracking, and complete privacy for all customer inputs.",
      badge: "Private & Free",
    },
    {
      icon: <Zap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      title: "Sub-15ms Latency",
      description:
        "Since vectorization and matching happen directly in the browser's JavaScript runtime, answers render instantly with zero network lag.",
      badge: "Ultra Fast",
    },
    {
      icon: <Sliders className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />,
      title: "Dynamic Smart Suggestions",
      description:
        "Whenever an answer is returned or when a query is below the confidence threshold, relevant related questions are proactively recommended.",
      badge: "User Experience",
    },
  ];

  return (
    <section id="features" className="py-20 sm:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800">
            <Zap className="w-3.5 h-3.5 text-indigo-500" />
            <span>Built for Modern Scale</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Engineered with Intelligent NLP Techniques
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
            Discover the mathematical and computational components powering FAQ Genius without external API overhead.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {featureList.map((feature, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between group hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {feature.icon}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                    {feature.badge}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
