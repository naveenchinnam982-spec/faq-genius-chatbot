import React from 'react';
import { Bot } from 'lucide-react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 transition-colors duration-200 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-100 dark:border-slate-800">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div
              onClick={() => onNavigate('home')}
              className="flex items-center gap-2.5 cursor-pointer select-none"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs">
                <Bot className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-indigo-500 dark:from-indigo-400 dark:to-indigo-300 bg-clip-text text-transparent">
                FAQ Genius
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
              Intelligent, production-grade FAQ chatbot website driven by modern client-side Natural Language Processing, TF-IDF vectorization, Cosine similarity, and Fuzzy text matching.
            </p>
          </div>

          {/* Quick Navigation Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Navigation
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <button onClick={() => onNavigate('home')} className="hover:text-indigo-600 transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('chatbot')} className="hover:text-indigo-600 transition-colors">
                  Chatbot
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('categories')} className="hover:text-indigo-600 transition-colors">
                  FAQ Directory
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-indigo-600 transition-colors">
                  About
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('contact')} className="hover:text-indigo-600 transition-colors">
                  Contact
                </button>
              </li>
            </ul>
          </div>

          {/* NLP Stack */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              NLP Engine
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <li>Text Tokenization</li>
              <li>TF-IDF Vectorization</li>
              <li>Cosine Similarity</li>
              <li>Fuse.js Fuzzy Matching</li>
              <li>Intent Recognition</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} FAQ Genius. All rights reserved.</p>
          <p>Built with React, TypeScript & Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
};
