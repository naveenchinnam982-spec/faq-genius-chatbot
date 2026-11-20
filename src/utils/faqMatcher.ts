import Fuse from 'fuse.js';
import { FAQItem, MatchResult } from '../types';
import { preprocessText } from './preprocessText';
import { TfidfVectorizer } from './tfidf';
import { calculateCosineSimilarity } from './cosineSimilarity';
import { matchIntent } from './intentMatcher';
import faqsData from '../data/faqs.json';

export const HIGH_CONFIDENCE_THRESHOLD = 0.75;
export const MEDIUM_CONFIDENCE_THRESHOLD = 0.55;

export class FAQMatcherEngine {
  private faqs: FAQItem[];
  private vectorizer: TfidfVectorizer;
  private fuseQuestions: Fuse<FAQItem>;
  private fuseKeywords: Fuse<{ faqId: string; keyword: string }>;

  constructor(faqs: FAQItem[] = faqsData as FAQItem[]) {
    this.faqs = faqs;
    this.vectorizer = new TfidfVectorizer();

    // Prepare corpus for TF-IDF
    const corpus = this.faqs.map((faq) => ({
      id: faq.id,
      text: `${faq.question} ${faq.keywords.join(' ')} ${faq.category}`,
    }));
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
   * 1. Detect Conversational Intent (Greetings, Introductions, Gratitude, Farewells, Help)
   * 2. Preprocess & Normalize User Query (Tokens, Stemming, Stop-word removal)
   * 3. Exact Question Matching
   * 4. Multi-Signal Hybrid Scoring (TF-IDF Cosine Similarity + Token Coverage + Fuse.js + Domain Anchor Boost)
   * 5. Strict Relevance Check & Confidence Thresholding (>= 55% needed, otherwise fallback)
   */
  public matchQuestion(query: string): MatchResult {
    const trimmed = query.trim();
    if (!trimmed) {
      return {
        faq: null,
        score: 0,
        method: 'fallback',
        replyText: "Please ask a question so I can assist you.",
        suggestions: this.getPopularSuggestions(3),
      };
    }

    // Step 1: Conversational Intent Handler
    const intent = matchIntent(trimmed);
    if (intent.isIntent && intent.response) {
      return {
        faq: null,
        score: 1.0,
        method: 'intent',
        replyText: intent.response,
        suggestions: intent.suggestedQuestions || this.getPopularSuggestions(3),
      };
    }

    // Step 2: NLP Preprocessing
    const preprocessed = preprocessText(trimmed);
    const queryTokens = preprocessed.normalizedTokens;

    // Reject empty token queries (e.g. only punctuation or meaningless chars)
    if (queryTokens.length === 0) {
      return this.createFallbackResult();
    }

    // Step 3: Exact Normalized String Match check
    const queryNormalizedStr = queryTokens.join(' ');
    for (const faq of this.faqs) {
      const faqProcessed = preprocessText(faq.question);
      if (
        faq.question.toLowerCase().trim() === trimmed.toLowerCase() ||
        faqProcessed.normalizedTokens.join(' ') === queryNormalizedStr
      ) {
        return {
          faq,
          score: 1.0,
          method: 'exact',
          replyText: faq.answer,
          suggestions: this.getRelatedQuestions(faq.id, faq.category, 3),
        };
      }
    }

    // Step 4: Multi-Signal Hybrid Scoring
    const queryVector = this.vectorizer.transform(trimmed);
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
        (queryTokenSet.has('track') && queryTokenSet.has('order')) ||
        (queryTokenSet.has('order') && (queryTokenSet.has('ship') || trimmed.toLowerCase().includes('where') || trimmed.toLowerCase().includes('status')))
      ) {
        if (faq.id === 'ord-01') domainBoost += 0.35;
      }

      // Return Policy Intent
      if (
        queryTokenSet.has('return') ||
        (queryTokenSet.has('refund') && (queryTokenSet.has('item') || queryTokenSet.has('policy') || queryTokenSet.has('product')))
      ) {
        if (faq.id === 'ord-07') domainBoost += 0.35;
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
        composite = Math.min(1.0, composite + 0.15);
      }

      // Penalty if query coverage is low and no domain intent was triggered
      if (queryCoverage < 0.35 && domainBoost === 0) {
        composite = composite * 0.40;
      }

      const finalScore = Math.min(1.0, Math.round(composite * 100) / 100);

      return {
        faq,
        score: finalScore,
        method: tfidfSim >= bestFuzzy ? ('tfidf' as const) : ('fuzzy' as const),
      };
    });

    scoredCandidates.sort((a, b) => b.score - a.score);
    const topCandidate = scoredCandidates[0];

    // Step 5: Strict Relevance Check & Confidence Thresholding
    // Required behavior:
    // >= 75%: High-confidence match (Verified FAQ)
    // 55% - 74%: Medium-confidence match (Possible FAQ Match)
    // Below 55%: Reject & return fallback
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
      };
    }

    // Below 55% confidence: reject and return exact fallback requested
    return this.createFallbackResult();
  }

  /**
   * Standard fallback response when no relevant FAQ passes the strict confidence threshold
   */
  private createFallbackResult(): MatchResult {
    return {
      faq: null,
      score: 0,
      method: 'fallback',
      replyText: "I'm sorry, I couldn't find a relevant answer in my FAQ database. Please try asking about accounts, registration, payments, orders, delivery, or technical support.",
      suggestions: this.getPopularSuggestions(3),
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
