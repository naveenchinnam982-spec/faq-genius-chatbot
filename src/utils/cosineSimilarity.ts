/**
 * Computes Cosine Similarity between two sparse vectors (Map<string, number>).
 * Cosine similarity = dot(A, B) / (||A|| * ||B||)
 * Since vectors produced by our TfidfVectorizer are already L2-normalized,
 * the cosine similarity simplifies to the dot product of matching terms!
 */
export function calculateCosineSimilarity(
  vecA: Map<string, number>,
  vecB: Map<string, number>
): number {
  if (!vecA || !vecB || vecA.size === 0 || vecB.size === 0) {
    return 0;
  }

  // Iterate over the smaller vector for computational efficiency
  const [smaller, larger] = vecA.size < vecB.size ? [vecA, vecB] : [vecB, vecA];

  let dotProduct = 0;
  smaller.forEach((valueA, term) => {
    const valueB = larger.get(term);
    if (valueB !== undefined) {
      dotProduct += valueA * valueB;
    }
  });

  // Bound to [0.0, 1.0] to guard against floating-point inaccuracies
  if (dotProduct <= 0) return 0;
  if (dotProduct >= 1) return 1;

  return Math.round(dotProduct * 10000) / 10000;
}
