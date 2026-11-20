import React from 'react';
import { Info, CheckCircle2 } from 'lucide-react';

export const About: React.FC = () => {
  const steps = [
    { num: '01', title: 'Lowercase Normalization', desc: 'Converts input text to uniform lowercase.' },
    { num: '02', title: 'Punctuation Removal', desc: 'Removes non-alphanumeric noise and symbols.' },
    { num: '03', title: 'Tokenization', desc: 'Splits queries into distinct individual words.' },
    { num: '04', title: 'Stop-Word Elimination', desc: 'Filters common words like "how", "the", "a".' },
    { num: '05', title: 'Morphological Stemming', desc: 'Reduces variants like "tracking" to "track".' },
    { num: '06', title: 'Salient Keywords', desc: 'Extracts core keywords for fast vector ranking.' },
  ];

  return (
    <section id="about" className="py-12 sm:py-16 bg-slate-100/60 dark:bg-slate-900/40">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60">
            <Info className="w-3.5 h-3.5 text-indigo-600" />
            <span>About The System</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            About FAQ Genius
          </h2>

          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-2xs text-left sm:text-center mt-4">
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
              FAQ Genius is an intelligent FAQ chatbot that uses Natural Language Processing techniques to understand user questions and retrieve the most relevant answers from a predefined FAQ dataset. It uses text preprocessing, TF-IDF vectorization, cosine similarity, and fuzzy matching to improve question matching and provide instant responses.
            </p>
          </div>
        </div>

        {/* 6 Clean Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 mt-6">
          {steps.map((s) => (
            <div
              key={s.num}
              className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/80 px-2 py-0.5 rounded">
                  Step {s.num}
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
              <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-0.5">
                {s.title}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
