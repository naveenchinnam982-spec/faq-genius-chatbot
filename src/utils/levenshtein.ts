/**
 * Genuine Levenshtein Distance & Normalized String Similarity implementation.
 *
 * Implements the Wagner-Fischer dynamic programming algorithm to calculate
 * the minimum single-character edit operations (insertions, deletions, substitutions)
 * required to transform one string into another.
 *
 * Used for typo tolerance, misspelled keyword matching, and fuzzy token correction.
 */

/**
 * Calculates the Levenshtein distance between two strings.
 * @param a First string
 * @param b Second string
 * @returns The minimum edit operations required
 */
export function calculateLevenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;

  if (m === 0) return n;
  if (n === 0) return m;

  // Space-optimized algorithm using two rows
  let prevRow = new Array<number>(n + 1);
  let currRow = new Array<number>(n + 1);

  for (let j = 0; j <= n; j++) {
    prevRow[j] = j;
  }

  for (let i = 1; i <= m; i++) {
    currRow[0] = i;
    const aChar = a[i - 1];

    for (let j = 1; j <= n; j++) {
      const bChar = b[j - 1];
      const cost = aChar === bChar ? 0 : 1;

      currRow[j] = Math.min(
        prevRow[j] + 1,       // deletion
        currRow[j - 1] + 1,   // insertion
        prevRow[j - 1] + cost // substitution
      );
    }

    // Copy currRow into prevRow for next iteration
    for (let j = 0; j <= n; j++) {
      prevRow[j] = currRow[j];
    }
  }

  return prevRow[n];
}

/**
 * Calculates the normalized similarity between two strings in the range [0.0, 1.0].
 * 1.0 indicates identical strings, 0.0 indicates no similarity.
 *
 * Formula: 1.0 - (levenshteinDistance / maxLength)
 */
export function calculateLevenshteinSimilarity(a: string, b: string): number {
  const cleanA = a.trim().toLowerCase();
  const cleanB = b.trim().toLowerCase();

  if (cleanA === cleanB) return 1.0;

  const maxLen = Math.max(cleanA.length, cleanB.length);
  if (maxLen === 0) return 1.0;

  const dist = calculateLevenshteinDistance(cleanA, cleanB);
  return Math.max(0, 1.0 - dist / maxLen);
}

/**
 * Finds the closest matching word in a vocabulary using Levenshtein distance.
 * Returns the best match if its distance is within the allowed threshold.
 */
export function findClosestWord(
  word: string,
  vocabulary: Iterable<string>,
  maxDistance: number = 2
): { match: string; distance: number; similarity: number } | null {
  const target = word.toLowerCase();
  let bestMatch: string | null = null;
  let bestDist = Infinity;
  let bestSim = 0;

  for (const vocab of vocabulary) {
    const v = vocab.toLowerCase();
    // Quick length difference check
    if (Math.abs(target.length - v.length) > maxDistance) continue;

    const dist = calculateLevenshteinDistance(target, v);
    if (dist <= maxDistance && dist < bestDist) {
      bestDist = dist;
      bestMatch = vocab;
      bestSim = 1.0 - dist / Math.max(target.length, v.length);
    }
  }

  if (bestMatch !== null && bestDist <= maxDistance) {
    return { match: bestMatch, distance: bestDist, similarity: bestSim };
  }

  return null;
}
