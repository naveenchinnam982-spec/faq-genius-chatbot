import { useState, useEffect, useCallback } from 'react';
import { ChatMessage, ChatStats } from '../types';
import { defaultFAQMatcher } from '../utils/faqMatcher';

const STORAGE_KEY_MESSAGES = 'faqgenius_chat_messages';
const STORAGE_KEY_STATS = 'faqgenius_chat_stats';

const INITIAL_BOT_MESSAGE: ChatMessage = {
  id: 'welcome-001',
  sender: 'bot',
  text: "Hello! Welcome to FAQ Genius. How can I help you today? Ask me any question or pick from the popular topics below.",
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  suggestions: [
    "How do I create a new account?",
    "What payment methods are supported?",
    "How can I track my order status?",
    "What is your return policy?"
  ]
};

export function useChatHistory() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY_MESSAGES);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (e) {
        console.error("Failed to load chat history", e);
      }
    }
    return [INITIAL_BOT_MESSAGE];
  });

  const [stats, setStats] = useState<ChatStats>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY_STATS);
        if (stored) {
          return JSON.parse(stored);
        }
      } catch (e) {
        console.error("Failed to load chat stats", e);
      }
    }
    return {
      totalQuestionsAsked: 0,
      helpfulCount: 0,
      unhelpfulCount: 0,
    };
  });

  const [isTyping, setIsTyping] = useState<boolean>(false);

  // Sync messages to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
    } catch (e) {
      console.error("Error saving chat messages", e);
    }
  }, [messages]);

  // Sync stats to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(stats));
    } catch (e) {
      console.error("Error saving chat stats", e);
    }
  }, [stats]);

  /**
   * Send a question to the chatbot
   */
  const sendMessage = useCallback((queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    const userMsgId = `user-${Date.now()}`;
    const userTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMessage: ChatMessage = {
      id: userMsgId,
      sender: 'user',
      text: trimmed,
      timestamp: userTimestamp,
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);

    // Update stats for questions asked
    setStats((prev) => ({
      ...prev,
      totalQuestionsAsked: prev.totalQuestionsAsked + 1,
    }));

    // Derive conversation context from recent messages for follow-up questions
    const lastBotWithFaq = [...messages].reverse().find((m) => m.sender === 'bot' && m.matchedFAQId);
    const lastUserMsg = [...messages].reverse().find((m) => m.sender === 'user');

    const conversationContext = lastBotWithFaq
      ? {
          lastFaqId: lastBotWithFaq.matchedFAQId,
          lastQuery: lastUserMsg?.text,
        }
      : undefined;

    // Realistic typing indicator delay (350ms - 550ms)
    setTimeout(() => {
      const matchResult = defaultFAQMatcher.matchQuestion(trimmed, conversationContext);

      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: matchResult.replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        matchedFAQId: matchResult.faq ? matchResult.faq.id : undefined,
        matchScore: matchResult.score,
        matchMethod: matchResult.method,
        suggestions: matchResult.suggestions,
        feedback: null,
      };

      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
    }, 450);
  }, []);

  /**
   * Clear chat conversation and reset to welcome message
   */
  const clearChat = useCallback(() => {
    setMessages([
      {
        ...INITIAL_BOT_MESSAGE,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, []);

  /**
   * Record helpful or unhelpful feedback for bot answers
   */
  const provideFeedback = useCallback((messageId: string, rating: 'helpful' | 'unhelpful') => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id === messageId) {
          return { ...msg, feedback: rating };
        }
        return msg;
      })
    );

    setStats((prev) => {
      if (rating === 'helpful') {
        return { ...prev, helpfulCount: prev.helpfulCount + 1 };
      } else {
        return { ...prev, unhelpfulCount: prev.unhelpfulCount + 1 };
      }
    });
  }, []);

  return {
    messages,
    isTyping,
    sendMessage,
    clearChat,
    provideFeedback,
    stats,
  };
}
