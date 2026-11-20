import React, { useState } from 'react';
import { Info, CheckCircle2, Sliders, Play } from 'lucide-react';
import { preprocessText } from '../utils/preprocessText';
import { defaultFAQMatcher } from '../utils/faqMatcher';

export const About: React.FC = () => {
  const [demoInput, setDemoInput] = useState('How can I track my order?');
  const [demoResult, setDemoResult] = useState(() => preprocessText('How can I track my order?'));
  const [matchDemo, setMatchDemo] = useState(() => defaultFAQMatcher.matchQuestion('How can I track my order?'));

  const handleTestPreprocessing = () => {
    const processed = preprocessText(demoInput);
    setDemoResult(processed);
    setMatchDemo(defaultFAQMatcher.matchQuestion(demoInput));
  };

  const steps = [
    {
      num: '01',
      title: 'Lowercase Conversion',
      desc: 'Normalizes case variations so "Track" and "track" map identically.',
    },
    {
      num: '02',
      title: 'Punctuation Removal',
      desc: 'Eliminates commas, question marks, and symbols that introduce noise.',
    },
    {
      num: '03',
      title: 'Tokenization',
      desc: 'Splits sentences into discrete lexical word units for analysis.',
    },
    {
      num: '04',
      title: 'Stop-Word Elimination',
      desc: 'Removes non-informative words like "how", "can", "i", "the", "a".',
    },
    {
      num: '05',
      title: 'Word Normalization',
      desc: 'Morphological stemming unites "tracking", "tracked", and "track".',
    },
    {
      num: '06',
      title: 'Keyword Extraction',
      desc: 'Ranks and identifies salient topical terms for fast vector scoring.',
    },
  ];

  return (
    <section id="about" className="py-20 sm:py-28 bg-slate-100/60 dark:bg-slate-900/60 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800">
            <Info className="w-3.5 h-3.5 text-indigo-500" />
            <span>Architecture & Objective</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
            About FAQ Genius
          </h2>

          {/* Exact required explanation */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-sm text-left sm:text-center">
            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed font-normal">
              FAQ Genius is an intelligent FAQ chatbot that uses Natural Language Processing techniques to understand user questions and retrieve the most relevant answers from a predefined FAQ dataset. It uses text preprocessing, TF-IDF vectorization, cosine similarity, and fuzzy matching to improve question matching and provide instant responses.
            </p>
          </div>
        </div>

        {/* 6-Step NLP Preprocessing Pipeline Breakdown */}
        <div className="mb-16">
          <h3 className="text-2xl font-bold text-slate-900 dark:text-white text-center mb-8">
            The 6-Step NLP Preprocessing Pipeline
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {steps.map((s) => (
              <div
                key={s.num}
                className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded">
                    Step {s.num}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
                <h4 className="font-bold text-base text-slate-900 dark:text-white">
                  {s.title}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Live Interactive NLP Pipeline Inspector */}
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-indigo-600" />
                <span>Live NLP Preprocessing Inspector</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Type any sample sentence to watch the NLP engine clean, tokenize, normalize, and match it in real-time.
              </p>
            </div>
          </div>

          {/* Interactive Input Bar */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={demoInput}
              onChange={(e) => setDemoInput(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter a test question..."
            />
            <button
              onClick={handleTestPreprocessing}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-colors shadow-sm"
            >
              <Play className="w-4 h-4" />
              <span>Inspect Pipeline</span>
            </button>
          </div>

          {/* Live Step Results Display */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 font-sans uppercase">Step 1 & 2: Cleaned Text</span>
              <p className="text-slate-800 dark:text-slate-200 break-words font-semibold">
                "{demoResult.cleaned || 'N/A'}"
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 font-sans uppercase">Step 3: Tokens ({demoResult.tokens.length})</span>
              <p className="text-indigo-600 dark:text-indigo-400 break-words">
                [{demoResult.tokens.map((t) => `"${t}"`).join(', ')}]
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 font-sans uppercase">Step 4 & 5: Filtered & Normalized</span>
              <p className="text-emerald-600 dark:text-emerald-400 break-words font-semibold">
                [{demoResult.normalizedTokens.map((t) => `"${t}"`).join(', ')}]
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-1">
              <span className="text-[11px] font-bold text-slate-400 font-sans uppercase">Step 6: Keywords</span>
              <p className="text-purple-600 dark:text-purple-400 break-words font-semibold">
                {demoResult.keywords.length > 0 ? demoResult.keywords.join(', ') : 'None'}
              </p>
            </div>
          </div>

          {/* Engine Outcome Box */}
          <div className="mt-4 p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <span className="font-bold text-indigo-700 dark:text-indigo-300">
                Engine Verdict ({matchDemo.method.toUpperCase()}):
              </span>
              <p className="text-slate-700 dark:text-slate-300">
                {matchDemo.faq ? `Matched: "${matchDemo.faq.question}"` : matchDemo.replyText}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-indigo-600 text-white font-bold font-mono">
                Similarity Score: {Math.round(matchDemo.score * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
