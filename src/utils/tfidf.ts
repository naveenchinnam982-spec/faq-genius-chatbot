import { preprocessText } from './preprocessText';

/**
 * TF-IDF Vectorizer
 * Computes Term Frequency (TF), Inverse Document Frequency (IDF),
 * and generates normalized TF-IDF vectors for documents and queries.
 */
export class TfidfVectorizer {
  private vocabulary: Map<string, number> = new Map();
  private idfMap: Map<string, number> = new Map();
  private documentCount: number = 0;
  private documentVectors: Map<string, Map<string, number>> = new Map();

  constructor() {}

  /**
   * Fit the vectorizer on a corpus of text documents.
   * Calculates document frequency (DF) and smooth IDF for all terms.
   */
  public fit(documents: { id: string; text: string }[]): void {
    this.vocabulary.clear();
    this.idfMap.clear();
    this.documentVectors.clear();
    this.documentCount = documents.length;

    const docTermFreqs: { id: string; terms: string[] }[] = [];
    const docFrequency: Map<string, number> = new Map();

    // Collect terms for each document
    documents.forEach((doc) => {
      const processed = preprocessText(doc.text);
      const uniqueTerms = new Set(processed.normalizedTokens);

      docTermFreqs.push({ id: doc.id, terms: processed.normalizedTokens });

      uniqueTerms.forEach((term) => {
        docFrequency.set(term, (docFrequency.get(term) || 0) + 1);
        if (!this.vocabulary.has(term)) {
          this.vocabulary.set(term, this.vocabulary.size);
        }
      });
    });

    // Compute smooth IDF: idf(t) = ln(1 + (N / (1 + df(t)))) + 1
    this.vocabulary.forEach((_, term) => {
      const df = docFrequency.get(term) || 0;
      const idf = Math.log(1 + (this.documentCount / (1 + df))) + 1;
      this.idfMap.set(term, idf);
    });

    // Precompute normalized TF-IDF vector for each document in the corpus
    docTermFreqs.forEach(({ id, terms }) => {
      const vec = this.computeTfidfVector(terms);
      this.documentVectors.set(id, vec);
    });
  }

  /**
   * Compute normalized TF-IDF sparse vector from an array of normalized tokens.
   */
  public computeTfidfVector(tokens: string[]): Map<string, number> {
    const vector = new Map<string, number>();
    if (tokens.length === 0) return vector;

    // Term Frequency (TF): count / total_tokens
    const termCounts = new Map<string, number>();
    tokens.forEach((term) => {
      termCounts.set(term, (termCounts.get(term) || 0) + 1);
    });

    let sumSquares = 0;

    termCounts.forEach((count, term) => {
      const idf = this.idfMap.get(term) || (Math.log(1 + (this.documentCount / 1)) + 1);
      // Augmented or sublinear TF: 1 + log(count) or standard count / len
      const tf = count / tokens.length;
      const weight = tf * idf;
      vector.set(term, weight);
      sumSquares += weight * weight;
    });

    // L2 Normalization
    const norm = Math.sqrt(sumSquares);
    if (norm > 0) {
      vector.forEach((val, term) => {
        vector.set(term, val / norm);
      });
    }

    return vector;
  }

  /**
   * Transform raw text into a normalized TF-IDF sparse vector.
   */
  public transform(text: string): Map<string, number> {
    const processed = preprocessText(text);
    return this.computeTfidfVector(processed.normalizedTokens);
  }

  /**
   * Get precomputed document vector by ID.
   */
  public getDocumentVector(id: string): Map<string, number> | undefined {
    return this.documentVectors.get(id);
  }
}
