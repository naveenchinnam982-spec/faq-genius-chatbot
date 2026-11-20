import React from 'react';
import { Cpu, ShieldCheck, Database, Search, Zap, Layers } from 'lucide-react';

export const Features: React.FC = () => {
  const featureList = [
    {
      icon: <Cpu className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      title: "NLP Preprocessing",
      description: "Cleans, normalizes, removes stop-words, and stems words for accurate matching.",
    },
    {
      icon: <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      title: "TF-IDF Vectorization",
      description: "Computes smooth inverse document frequencies across the entire FAQ corpus.",
    },
    {
      icon: <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      title: "Cosine Similarity",
      description: "Calculates directional vector angles for fast semantic alignment scoring.",
    },
    {
      icon: <Search className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      title: "Fuzzy Typo Matching",
      description: "Fuse.js Bitap algorithm tolerates misspellings and accidental typos.",
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      title: "Zero API Keys Required",
      description: "100% private client-side processing with zero third-party subscription fees.",
    },
    {
      icon: <Zap className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      title: "Instant Sub-15ms Latency",
      description: "Runs directly in browser runtime for instantaneous answer rendering.",
    },
  ];

  return (
    <section id="features" className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
            <Zap className="w-3.5 h-3.5 text-indigo-600" />
            <span>Core Capabilities</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            NLP Matching Architecture
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Intelligent question matching powered by proven mathematical and natural language algorithms.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {featureList.map((f, i) => (
            <div
              key={i}
              className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs hover:border-indigo-400 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center mb-2.5">
                {f.icon}
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-1">
                {f.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
