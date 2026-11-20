import Fuse from 'fuse.js';
import { FAQItem, MatchResult } from '../types';
import { preprocessText } from './preprocessText';
import { TfidfVectorizer } from './tfidf';
import { calculateCosineSimilarity } from './cosineSimilarity';
import { matchIntent } from './intentMatcher';
import faqsData from '../data/faqs.json';

export class FAQMatcherEngine {
  private faqs: FAQItem[];
  private vectorizer: TfidfVectorizer;
  private fuse: Fuse<FAQItem>;
  private similarityThreshold: number = 0.32;

  constructor(faqs: FAQItem[] = faqsData as FAQItem[], threshold: number = 0.32) {
    this.faqs = faqs;
    this.similarityThreshold = threshold;
    this.vectorizer = new TfidfVectorizer();

    // Prepare corpus for TF-IDF training:
    // Combine question, category, and keywords for a rich semantic representation
    const corpus = this.faqs.map((faq) => ({
      id: faq.id,
      text: `${faq.question} ${faq.keywords.join(' ')} ${faq.category}`,
    }));
    this.vectorizer.fit(corpus);

    // Initialize Fuse.js for fuzzy matching (fault-tolerant against typos and misspellings)
    this.fuse = new Fuse(this.faqs, {
      keys: [
        { name: 'question', weight: 0.6 },
        { name: 'keywords', weight: 0.3 },
        { name: 'answer', weight: 0.1 },
      ],
      includeScore: true,
      threshold: 0.55, // 0.0 is perfect match, 1.0 matches anything
      ignoreLocation: true,
      minMatchCharLength: 2,
    });
  }

  /**
   * Set similarity threshold
   */
  public setThreshold(threshold: number) {
    this.similarityThreshold = threshold;
  }

  /**
   * Get all loaded FAQs
   */
  public getAllFAQs(): FAQItem[] {
    return this.faqs;
  }

  /**
   * Main matching function:
   * 1. Checks conversational intents (greetings, identity, thanks, goodbye, help, weather).
   * 2. Checks exact or near-exact normalized question matches.
   * 3. Calculates TF-IDF cosine similarity.
   * 4. Calculates Fuse.js fuzzy similarity score (1 - fuseScore).
   * 5. Calculates keyword overlap (Jaccard / intersection).
   * 6. Blends scores into a composite similarity score.
   * 7. Returns best answer if score >= threshold, or a polite fallback with suggestions.
   */
  public matchQuestion(query: string): MatchResult {
    const trimmed = query.trim();
    if (!trimmed) {
      return {
        faq: null,
        score: 0,
        method: 'fallback',
        replyText: "Please type a question so I can assist you.",
        suggestions: this.getRandomSuggestions(3),
      };
    }

    // Step 1: Check Conversational Intent
    const intent = matchIntent(trimmed);
    if (intent.isIntent && intent.response) {
      return {
        faq: null,
        score: 1.0,
        method: 'intent',
        replyText: intent.response,
        suggestions: intent.suggestedQuestions || this.getRandomSuggestions(3),
      };
    }

    // Step 2: NLP Preprocessing
    const preprocessedQuery = preprocessText(trimmed);
    const queryNormalizedTokens = new Set(preprocessedQuery.normalizedTokens);

    // If query has no substantive tokens (e.g. only punctuation or stop words)
    if (preprocessedQuery.normalizedTokens.length === 0) {
      return {
        faq: null,
        score: 0,
        method: 'fallback',
        replyText: "I'm sorry, I couldn't find an accurate answer to your question. Please try asking differently or select a category to explore related FAQs.",
        suggestions: this.getRandomSuggestions(3),
      };
    }

    // Step 3: Exact / Normalized Exact Match check
    const queryNormalizedStr = preprocessedQuery.normalizedTokens.join(' ');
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

    // Step 4: TF-IDF Vectorization & Cosine Similarity
    const queryVector = this.vectorizer.transform(trimmed);
    const tfidfScores = new Map<string, number>();

    this.faqs.forEach((faq) => {
      const docVector = this.vectorizer.getDocumentVector(faq.id);
      if (docVector) {
        const sim = calculateCosineSimilarity(queryVector, docVector);
        tfidfScores.set(faq.id, sim);
      } else {
        tfidfScores.set(faq.id, 0);
      }
    });

    // Step 5: Fuse.js Fuzzy Matching
    const fuseResults = this.fuse.search(trimmed);
    const fuzzyScores = new Map<string, number>();
    fuseResults.forEach((result) => {
      // Fuse score: 0 is perfect match, 1 is mismatch
      const sim = result.score !== undefined ? Math.max(0, 1 - result.score) : 0;
      fuzzyScores.set(result.item.id, sim);
    });

    // Step 6: Keyword Overlap Score
    const keywordScores = new Map<string, number>();
    this.faqs.forEach((faq) => {
      const faqTerms = new Set([
        ...preprocessText(faq.question).normalizedTokens,
        ...faq.keywords.map((k) => preprocessText(k).normalizedTokens).flat(),
      ]);

      let intersection = 0;
      queryNormalizedTokens.forEach((qt) => {
        if (faqTerms.has(qt)) intersection++;
      });

      const union = new Set([...queryNormalizedTokens, ...faqTerms]).size;
      const jaccard = union > 0 ? intersection / union : 0;
      // Also calculate query coverage
      const coverage = queryNormalizedTokens.size > 0 ? intersection / queryNormalizedTokens.size : 0;
      keywordScores.set(faq.id, 0.6 * coverage + 0.4 * jaccard);
    });

    // Step 7: Composite Hybrid Scoring
    // Weights: TF-IDF (40%), Fuzzy Matching (35%), Keyword Overlap (25%)
    const scoredList = this.faqs.map((faq) => {
      const tfidf = tfidfScores.get(faq.id) || 0;
      const fuzzy = fuzzyScores.get(faq.id) || 0;
      const keyword = keywordScores.get(faq.id) || 0;

      // Bonus if keyword overlap is high
      let composite = (tfidf * 0.40) + (fuzzy * 0.35) + (keyword * 0.25);

      // Extra boost if multiple query tokens exactly hit keywords
      if (keyword > 0.5) {
        composite = Math.min(1.0, composite + 0.15);
      }

      return {
        faq,
        compositeScore: Math.round(composite * 1000) / 1000,
        tfidfScore: tfidf,
        fuzzyScore: fuzzy,
        keywordScore: keyword,
      };
    });

    scoredList.sort((a, b) => b.compositeScore - a.compositeScore);

    const best = scoredList[0];

    // Determine if score passes threshold
    if (best && best.compositeScore >= this.similarityThreshold) {
      // Find top related suggestions (from remaining candidates with decent relevance)
      const suggestions = scoredList
        .slice(1, 6)
        .filter((item) => item.compositeScore > 0.18 || item.faq.category === best.faq.category)
        .slice(0, 3)
        .map((item) => item.faq.question);

      // Fallback suggestions if not enough found
      const finalSuggestions =
        suggestions.length > 0
          ? suggestions
          : this.getRelatedQuestions(best.faq.id, best.faq.category, 3);

      return {
        faq: best.faq,
        score: best.compositeScore,
        method: best.tfidfScore >= best.fuzzyScore ? 'tfidf' : 'fuzzy',
        replyText: best.faq.answer,
        suggestions: finalSuggestions,
        matchedKeywords: Array.from(queryNormalizedTokens),
      };
    }

    // Similarity is below threshold: provide fallback and smart suggestions
    const topSuggestions = scoredList
      .slice(0, 3)
      .filter((item) => item.compositeScore > 0.1)
      .map((item) => item.faq.question);

    return {
      faq: null,
      score: best ? best.compositeScore : 0,
      method: 'fallback',
      replyText:
        "I'm sorry, I couldn't find an accurate answer to your question. Please try asking differently or select a category to explore related FAQs.",
      suggestions:
        topSuggestions.length > 0 ? topSuggestions : this.getRandomSuggestions(3),
    };
  }

  /**
   * Helper: Get related questions within the same category
   */
  public getRelatedQuestions(currentFaqId: string, category: string, count: number = 3): string[] {
    const categoryFaqs = this.faqs.filter(
      (f) => f.id !== currentFaqId && f.category === category
    );
    return categoryFaqs.slice(0, count).map((f) => f.question);
  }

  /**
   * Helper: Get random diverse suggestions across categories
   */
  public getRandomSuggestions(count: number = 3): string[] {
    const popularIds = ['acc-01', 'pay-01', 'ord-01', 'prod-01', 'pay-05', 'tech-01'];
    const candidates = this.faqs.filter((f) => popularIds.includes(f.id));
    return candidates.slice(0, count).map((f) => f.question);
  }
}

// Export singleton instance initialized with default dataset
export const defaultFAQMatcher = new FAQMatcherEngine();
