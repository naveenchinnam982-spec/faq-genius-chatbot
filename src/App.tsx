import React, { useState } from 'react';
import { useTheme } from './hooks/useTheme';
import { useChatHistory } from './hooks/useChatHistory';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Chatbot } from './components/Chatbot';
import { FAQExplorer } from './components/FAQExplorer';
import { Features } from './components/Features';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import faqsData from './data/faqs.json';
import { FAQItem } from './types';

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { messages, isTyping, sendMessage, clearChat, provideFeedback, stats } = useChatHistory();
  const [selectedQuestionForChat, setSelectedQuestionForChat] = useState<string>('');

  const faqs = faqsData as FAQItem[];

  // Smooth navigation to target sections
  const handleNavigate = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      const navOffset = 80;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  // When a user selects a question from Hero or FAQ Explorer
  const handleSelectQuestion = (question: string) => {
    setSelectedQuestionForChat(question);
    handleNavigate('chatbot');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      {/* Top Navigation */}
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        onNavigate={handleNavigate}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section with Live Stats */}
        <Hero
          faqs={faqs}
          chatStats={stats}
          onNavigate={handleNavigate}
          onSelectQuestion={handleSelectQuestion}
        />

        {/* Interactive Chatbot Interface */}
        <Chatbot
          messages={messages}
          isTyping={isTyping}
          onSendMessage={sendMessage}
          onClearChat={clearChat}
          onFeedback={provideFeedback}
          initialQuestion={selectedQuestionForChat}
          onClearInitialQuestion={() => setSelectedQuestionForChat('')}
        />

        {/* FAQ Explorer & Search */}
        <FAQExplorer
          faqs={faqs}
          onAskInChat={handleSelectQuestion}
        />

        {/* Features & NLP Capabilities */}
        <Features />

        {/* About Section & Live NLP Pipeline Inspector */}
        <About />

        {/* Contact Section (Netlify-Ready) */}
        <Contact />
      </main>

      {/* Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
};

export default App;
