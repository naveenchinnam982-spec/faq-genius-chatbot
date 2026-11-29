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

export type FAQIntentCategory =
  | 'greeting'
  | 'general_information'
  | 'registration_account'
  | 'login_authentication'
  | 'payment_billing'
  | 'orders_tracking'
  | 'delivery_shipping'
  | 'returns_refunds'
  | 'technical_support'
  | 'privacy_security'
  | 'follow_up'
  | 'unknown_unrelated';

export interface ConversationContext {
  lastFaqId?: string;
  lastCategory?: string;
  lastIntent?: FAQIntentCategory;
  lastQuery?: string;
  history?: Array<{ role: 'user' | 'bot'; text: string; faqId?: string }>;
}

export interface MatchResult {
  faq: FAQItem | null;
  score: number;
  method: 'exact' | 'intent' | 'tfidf' | 'fuzzy' | 'fallback';
  replyText: string;
  suggestions: string[];
  matchedKeywords?: string[];
  intentCategory?: FAQIntentCategory;
  isFollowUp?: boolean;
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
