import Fuse from 'fuse.js';
import { FAQItem, MatchResult, ConversationContext } from '../types';
import { preprocessText } from './preprocessText';
import { TfidfVectorizer } from './tfidf';
import { calculateCosineSimilarity } from './cosineSimilarity';
import { matchIntent, detectGeneralCategory } from './intentMatcher';
import { findClosestWord } from './levenshtein';
import faqsData from '../data/faqs.json';

export const HIGH_CONFIDENCE_THRESHOLD = 0.75;
export const MEDIUM_CONFIDENCE_THRESHOLD = 0.55;

export class FAQMatcherEngine {
  private faqs: FAQItem[];
  private vectorizer: TfidfVectorizer;
  private fuseQuestions: Fuse<FAQItem>;
  private fuseKeywords: Fuse<{ faqId: string; keyword: string }>;
  private rawVocabulary: Set<string>;

  constructor(faqs: FAQItem[] = faqsData as FAQItem[]) {
    this.faqs = faqs;
    this.vectorizer = new TfidfVectorizer();
    this.rawVocabulary = new Set<string>();

    // Prepare corpus for TF-IDF and build raw vocabulary for Levenshtein typo correction
    const corpus = this.faqs.map((faq) => {
      const text = `${faq.question} ${faq.keywords.join(' ')} ${faq.category}`;
      const words = text.toLowerCase().replace(/[^\w\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 3);
      words.forEach((w) => this.rawVocabulary.add(w));
      return { id: faq.id, text };
    });
    this.vectorizer.fit(corpus);

    // Fuse.js for questions
    this.fuseQuestions = new Fuse(this.faqs, {
      keys: ['question'],
      includeScore: true,
      threshold: 0.50,
      ignoreLocation: true,
      minMatchCharLength: 3,
    });

    // Fuse.js for keywords
    const keywordPairs: { faqId: string; keyword: string }[] = [];
    this.faqs.forEach((faq) => {
      faq.keywords.forEach((kw) => {
        keywordPairs.push({ faqId: faq.id, keyword: kw });
      });
    });

    this.fuseKeywords = new Fuse(keywordPairs, {
      keys: ['keyword'],
      includeScore: true,
      threshold: 0.50,
      ignoreLocation: true,
      minMatchCharLength: 3,
    });
  }

  public getAllFAQs(): FAQItem[] {
    return this.faqs;
  }

  /**
   * Main Question Matching Pipeline:
   * 1. Detect Conversational & Contextual Follow-Up Intent
   * 2. Typo Recovery via Levenshtein Distance & NLP Preprocessing
   * 3. Exact & Short Question Matching
   * 4. Multi-Signal Hybrid Scoring (TF-IDF Cosine Similarity + Token Coverage + Fuse.js + Domain Anchor Boost)
   * 5. Strict Relevance Check & Calibrated Confidence Thresholding (>= 55% needed, otherwise fallback)
   */
  public matchQuestion(query: string, context?: ConversationContext): MatchResult {
    const trimmed = query.trim();
    if (!trimmed) {
      return {
        faq: null,
        score: 0,
        method: 'fallback',
        replyText: "Please ask a question so I can assist you.",
        suggestions: this.getPopularSuggestions(3),
        intentCategory: 'unknown_unrelated',
      };
    }

    // Step 1: Conversational & Follow-Up Intent Handler
    const intent = matchIntent(trimmed, context);
    if (intent.isIntent && intent.response) {
      if (intent.isFollowUp && intent.resolvedFaq) {
        return {
          faq: intent.resolvedFaq,
          score: 0.92,
          method: 'intent',
          replyText: intent.response,
          suggestions: intent.suggestedQuestions || this.getRelatedQuestions(intent.resolvedFaq.id, intent.resolvedFaq.category, 3),
          intentCategory: 'follow_up',
          isFollowUp: true,
        };
      }

      return {
        faq: null,
        score: 1.0,
        method: 'intent',
        replyText: intent.response,
        suggestions: intent.suggestedQuestions || this.getPopularSuggestions(3),
        intentCategory: intent.intentCategory,
      };
    }

    // Step 2: Typo Recovery using Levenshtein Distance & NLP Preprocessing
    let hasTypos = false;
    const rawWords = trimmed.toLowerCase().replace(/[^\w\s]/g, ' ').split(/\s+/).filter(Boolean);
    const correctedWords = rawWords.map((w) => {
      if (this.rawVocabulary.has(w) || w.length < 3) return w;
      const match = findClosestWord(w, this.rawVocabulary, w.length <= 4 ? 1 : 2);
      if (match && match.similarity >= 0.70) {
        hasTypos = true;
        return match.match;
      }
      return w;
    });

    const effectiveQueryStr = hasTypos ? correctedWords.join(' ') : trimmed;
    const preprocessed = preprocessText(effectiveQueryStr);
    const queryTokens = preprocessed.normalizedTokens;

    // Reject empty token queries (e.g. only punctuation or meaningless chars)
    if (queryTokens.length === 0) {
      return this.createFallbackResult();
    }

    // Step 3: Exact Question Match check (case-insensitive, trimmed, punctuation-cleaned)
    const cleanExactStr = (s: string) =>
      s.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
    const cleanedQuery = cleanExactStr(trimmed);

    for (const faq of this.faqs) {
      if (cleanExactStr(faq.question) === cleanedQuery) {
        return {
          faq,
          score: 1.0,
          method: 'exact',
          replyText: faq.answer,
          suggestions: this.getRelatedQuestions(faq.id, faq.category, 3),
          intentCategory: detectGeneralCategory(cleanedQuery),
        };
      }
    }

    // Step 3B: Short Question Direct Canonical Mapping
    const detectedIntent = detectGeneralCategory(cleanedQuery);
    if (queryTokens.length <= 2) {
      const shortQuery = cleanExactStr(trimmed);
      const shortMap: Record<string, string> = {
        'registration': 'acc-01',
        'register': 'acc-01',
        'sign up': 'acc-01',
        'signup': 'acc-01',
        'refund': 'pay-05',
        'refund policy': 'pay-05',
        'order status': 'ord-01',
        'track order': 'ord-01',
        'tracking': 'ord-01',
        'password': 'acc-02',
        'forgot password': 'acc-02',
        'password reset': 'acc-02',
        'payment': 'pay-01',
        'payments': 'pay-01',
        'payment methods': 'pay-01',
        'return policy': 'ord-07',
        'returns': 'ord-07',
        'delivery': 'ord-02',
        'shipping': 'ord-02',
        'pricing': 'prod-01',
        'pricing options': 'prod-01',
        'pricing option': 'prod-01',
        'pricing plans': 'prod-01',
        'plans': 'prod-01',
        'subscription tiers': 'prod-01',
        'subscription': 'prod-01',
        'free trial': 'prod-02',
        'support': 'gen-02',
        'customer support': 'gen-02',
      };

      const matchedId = shortMap[shortQuery];
      if (matchedId) {
        const shortFaq = this.faqs.find((f) => f.id === matchedId);
        if (shortFaq) {
          return {
            faq: shortFaq,
            score: 0.92,
            method: 'tfidf',
            replyText: shortFaq.answer,
            suggestions: this.getRelatedQuestions(shortFaq.id, shortFaq.category, 3),
            intentCategory: detectedIntent,
          };
        }
      }
    }

    // Step 4: Multi-Signal Hybrid Scoring
    const queryVector = this.vectorizer.transform(effectiveQueryStr);
    const queryTokenSet = new Set(queryTokens);

    // Fuse.js fuzzy searches
    const questionFuseResults = this.fuseQuestions.search(trimmed);
    const questionFuzzyMap = new Map<string, number>();
    questionFuseResults.forEach((res) => {
      const sim = res.score !== undefined ? Math.max(0, 1 - res.score) : 0;
      questionFuzzyMap.set(res.item.id, sim);
    });

    const keywordFuseResults = this.fuseKeywords.search(trimmed);
    const keywordFuzzyMap = new Map<string, number>();
    keywordFuseResults.forEach((res) => {
      const sim = res.score !== undefined ? Math.max(0, 1 - res.score) : 0;
      const current = keywordFuzzyMap.get(res.item.faqId) || 0;
      if (sim > current) {
        keywordFuzzyMap.set(res.item.faqId, sim);
      }
    });

    // Score all candidates
    const scoredCandidates = this.faqs.map((faq) => {
      const docVector = this.vectorizer.getDocumentVector(faq.id);
      const tfidfSim = docVector ? calculateCosineSimilarity(queryVector, docVector) : 0;

      // Extract all tokens of the FAQ question and its keywords
      const faqQuestionTokens = new Set(preprocessText(faq.question).normalizedTokens);
      const faqKeywordTokens = new Set(
        faq.keywords.flatMap((k) => preprocessText(k).normalizedTokens)
      );
      const allFaqTokens = new Set([...faqQuestionTokens, ...faqKeywordTokens]);

      // Calculate Query Coverage: what % of user's query tokens exist in this FAQ?
      let matchedCount = 0;
      queryTokenSet.forEach((token) => {
        if (allFaqTokens.has(token)) {
          matchedCount++;
        }
      });
      let queryCoverage = queryTokens.length > 0 ? matchedCount / queryTokens.length : 0;

      const qFuzzy = questionFuzzyMap.get(faq.id) || 0;
      const kFuzzy = keywordFuzzyMap.get(faq.id) || 0;
      const bestFuzzy = Math.max(qFuzzy, kFuzzy);

      // If no exact tokens matched and fuzzy score is low, this FAQ is completely unrelated
      if (matchedCount === 0 && bestFuzzy < 0.40) {
        return {
          faq,
          score: 0,
          method: 'tfidf' as const,
        };
      }

      // If matchedCount is 0 but fuzzy is high (typo in keywords/question), impute coverage
      if (matchedCount === 0 && bestFuzzy >= 0.40) {
        queryCoverage = bestFuzzy * 0.70;
      }

      // Domain-specific Intent Anchor Boosts
      let domainBoost = 0;

      // Contextual Category Affinity Boost
      if (context?.lastCategory && faq.category === context.lastCategory && matchedCount > 0) {
        domainBoost += 0.08;
      }

      // Account / Registration Intent
      if (
        queryTokenSet.has('regist') ||
        (queryTokenSet.has('account') &&
          (trimmed.toLowerCase().includes('create') ||
            trimmed.toLowerCase().includes('open') ||
            trimmed.toLowerCase().includes('new') ||
            trimmed.toLowerCase().includes('sign up')))
      ) {
        if (faq.id === 'acc-01') domainBoost += 0.35;
      }

      // Payment / UPI / Credit Card Intent
      if (
        queryTokenSet.has('upi') ||
        queryTokenSet.has('card') ||
        (queryTokenSet.has('pay') &&
          (queryTokenSet.has('method') || queryTokenSet.has('currenc') || queryTokenSet.has('accept'))) ||
        trimmed.toLowerCase().includes('credit card') ||
        trimmed.toLowerCase().includes('debit card')
      ) {
        if (faq.id === 'pay-01') domainBoost += 0.35;
      }

      // Order Tracking Intent
      if (
        (queryTokenSet.has('track') && (queryTokenSet.has('order') || queryTokenSet.has('packag') || queryTokenSet.has('ship'))) ||
        (queryTokenSet.has('order') && (queryTokenSet.has('ship') || queryTokenSet.has('packag') || trimmed.toLowerCase().includes('where') || trimmed.toLowerCase().includes('status')))
      ) {
        if (faq.id === 'ord-01') domainBoost += 0.35;
      }

      // Subscription Cancellation Intent
      if (
        queryTokenSet.has('cancel') &&
        (queryTokenSet.has('subscript') || queryTokenSet.has('tier') || queryTokenSet.has('plan'))
      ) {
        if (faq.id === 'pay-06') domainBoost += 0.35;
      }

      // Return Policy Intent
      if (
        queryTokenSet.has('return') ||
        trimmed.toLowerCase().includes('send back') ||
        trimmed.toLowerCase().includes('days do i have to return') ||
        trimmed.toLowerCase().includes('product return')
      ) {
        if (faq.id === 'ord-07') domainBoost += 0.35;
      }

      // Refund Policy Intent
      if (
        queryTokenSet.has('refund') ||
        trimmed.toLowerCase().includes('refund') ||
        trimmed.toLowerCase().includes('money back')
      ) {
        if (faq.id === 'pay-05') domainBoost += 0.35;
      }

      // Annual Billing / Discount Intent
      if (
        (queryTokenSet.has('annual') && (queryTokenSet.has('discount') || queryTokenSet.has('bill') || queryTokenSet.has('pay'))) ||
        trimmed.toLowerCase().includes('annual discount') ||
        trimmed.toLowerCase().includes('year upfront') ||
        trimmed.toLowerCase().includes('full year')
      ) {
        if (faq.id === 'pay-03') domainBoost += 0.35;
      }

      // Permanent Account Deletion / GDPR Erase Intent
      if (
        (queryTokenSet.has('erase') || trimmed.toLowerCase().includes('erase') || trimmed.toLowerCase().includes('delete my account') || trimmed.toLowerCase().includes('permanently delete')) &&
        (queryTokenSet.has('account') || queryTokenSet.has('data') || queryTokenSet.has('person'))
      ) {
        if (faq.id === 'acc-05') domainBoost += 0.35;
      }

      // Pricing & Subscription Tiers Intent
      if (
        (queryTokenSet.has('price') && !trimmed.toLowerCase().includes('shipping cost')) ||
        trimmed.toLowerCase().includes('pricing') ||
        trimmed.toLowerCase().includes('subscription tier') ||
        trimmed.toLowerCase().includes('subscription plan')
      ) {
        if (faq.id === 'prod-01') domainBoost += 0.35;
      }

      // Password Reset Intent
      if (
        queryTokenSet.has('password') ||
        trimmed.toLowerCase().includes('passwrd') ||
        trimmed.toLowerCase().includes('resett')
      ) {
        if (faq.id === 'acc-02') domainBoost += 0.35;
      }

      // Compute weighted confidence score
      let composite = (tfidfSim * 0.30) + (queryCoverage * 0.35) + (bestFuzzy * 0.20) + domainBoost;

      // Bonus for high query coverage + high TF-IDF
      if (queryCoverage >= 0.70 && tfidfSim >= 0.30) {
        composite += 0.10;
      }

      // Penalty if query coverage is low and no domain intent was triggered
      // For short queries (< 6 tokens), require queryCoverage >= 0.35
      // For long natural language queries (>= 6 tokens), avoid penalizing if multiple salient domain tokens or TF-IDF matched
      if (queryTokens.length < 6) {
        if (queryCoverage < 0.35 && domainBoost === 0) {
          composite = composite * 0.40;
        }
      } else {
        if (matchedCount < 2 && domainBoost === 0 && tfidfSim < 0.15) {
          composite = composite * 0.40;
        }
      }

      // Genuine scoring: never display fake 100% for non-exact queries.
      // Cap semantic matches at 0.95 (and typo/fuzzy matches at 0.90)
      const maxAllowedScore = (hasTypos || (bestFuzzy > tfidfSim && queryCoverage < 0.60)) ? 0.90 : 0.95;
      const finalScore = Math.min(maxAllowedScore, Math.round(composite * 100) / 100);

      const method = hasTypos
        ? ('fuzzy' as const)
        : (tfidfSim >= bestFuzzy ? ('tfidf' as const) : ('fuzzy' as const));

      return {
        faq,
        score: finalScore,
        method,
      };
    });

    scoredCandidates.sort((a, b) => b.score - a.score);
    const topCandidate = scoredCandidates[0];

    // Step 5: Strict Relevance Check & Calibrated Confidence Thresholding
    // Required behavior:
    // >= 75%: High-confidence match (Verified FAQ)
    // 55% - 74%: Medium-confidence match (Possible FAQ Match)
    // Below 55%: Reject & return calibrated fallback
    if (topCandidate && topCandidate.score >= MEDIUM_CONFIDENCE_THRESHOLD) {
      // Find top related suggestions
      const suggestions = scoredCandidates
        .slice(1, 6)
        .filter((c) => c.score >= 0.25 || c.faq.category === topCandidate.faq.category)
        .slice(0, 3)
        .map((c) => c.faq.question);

      const finalSuggestions =
        suggestions.length > 0
          ? suggestions
          : this.getRelatedQuestions(topCandidate.faq.id, topCandidate.faq.category, 3);

      return {
        faq: topCandidate.faq,
        score: topCandidate.score,
        method: topCandidate.method,
        replyText: topCandidate.faq.answer,
        suggestions: finalSuggestions,
        matchedKeywords: Array.from(queryTokenSet),
        intentCategory: detectedIntent,
      };
    }

    // Below 55% confidence: reject and return calibrated fallback requested
    return this.createFallbackResult();
  }

  /**
   * Calibrated fallback response when no relevant FAQ passes the strict confidence threshold
   */
  private createFallbackResult(): MatchResult {
    return {
      faq: null,
      score: 0,
      method: 'fallback',
      replyText: "I'm sorry, I couldn't find a sufficiently relevant answer in my FAQ database. Could you please rephrase your question or choose one of the suggested topics?",
      suggestions: this.getPopularSuggestions(3),
      intentCategory: 'unknown_unrelated',
    };
  }

  public getRelatedQuestions(currentFaqId: string, category: string, count: number = 3): string[] {
    const categoryFaqs = this.faqs.filter(
      (f) => f.id !== currentFaqId && f.category === category
    );
    return categoryFaqs.slice(0, count).map((f) => f.question);
  }

  public getPopularSuggestions(count: number = 3): string[] {
    const popularIds = ['acc-01', 'pay-01', 'ord-01', 'ord-07', 'acc-02', 'prod-01'];
    const candidates = this.faqs.filter((f) => popularIds.includes(f.id));
    return candidates.slice(0, count).map((f) => f.question);
  }
}

export const defaultFAQMatcher = new FAQMatcherEngine();
