export interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  keywords: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  matchedFAQId?: string;
  matchScore?: number;
  matchMethod?: 'exact' | 'intent' | 'tfidf' | 'fuzzy' | 'fallback';
  suggestions?: string[];
  feedback?: 'helpful' | 'unhelpful' | null;
}

export interface MatchResult {
  faq: FAQItem | null;
  score: number;
  method: 'exact' | 'intent' | 'tfidf' | 'fuzzy' | 'fallback';
  replyText: string;
  suggestions: string[];
  matchedKeywords?: string[];
}

export type CategoryName =
  | 'All'
  | 'General Information'
  | 'Account and Registration'
  | 'Products and Services'
  | 'Payments and Billing'
  | 'Orders and Delivery'
  | 'Technical Support';

export interface ChatStats {
  totalQuestionsAsked: number;
  helpfulCount: number;
  unhelpfulCount: number;
}
