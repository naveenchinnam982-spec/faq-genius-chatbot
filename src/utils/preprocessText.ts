// Stop words list for English
export const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are', 'aren\'t', 'as', 'at',
  'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
  'can', 'can\'t', 'cannot', 'could', 'couldn\'t', 'did', 'didn\'t', 'do', 'does', 'doesn\'t', 'doing', 'don\'t', 'down', 'during',
  'each', 'few', 'for', 'from', 'further', 'had', 'hadn\'t', 'has', 'hasn\'t', 'have', 'haven\'t', 'having', 'he', 'he\'d', 'he\'ll', 'he\'s', 'her', 'here', 'here\'s', 'hers', 'herself', 'him', 'himself', 'his', 'how', 'how\'s',
  'i', 'i\'d', 'i\'ll', 'i\'m', 'i\'ve', 'if', 'in', 'into', 'is', 'isn\'t', 'it', 'it\'s', 'its', 'itself',
  'let\'s', 'me', 'more', 'most', 'mustn\'t', 'my', 'myself',
  'no', 'nor', 'not', 'of', 'off', 'on', 'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own',
  'same', 'shan\'t', 'she', 'she\'d', 'she\'ll', 'she\'s', 'should', 'shouldn\'t', 'so', 'some', 'such',
  'than', 'that', 'that\'s', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'there\'s', 'these', 'they', 'they\'d', 'they\'ll', 'they\'re', 'they\'ve', 'this', 'those', 'through', 'to', 'too',
  'under', 'until', 'up', 'very',
  'was', 'wasn\'t', 'we', 'we\'d', 'we\'ll', 'we\'re', 'we\'ve', 'were', 'weren\'t', 'what', 'what\'s', 'when', 'when\'s', 'where', 'where\'s', 'which', 'while', 'who', 'who\'s', 'whom', 'why', 'why\'s', 'with', 'won\'t', 'would', 'wouldn\'t',
  'you', 'you\'d', 'you\'ll', 'you\'re', 'you\'ve', 'your', 'yours', 'yourself', 'yourselves'
]);

/**
 * Step 5: Word Normalization (Stemming / Lemmatization approximation)
 * Normalizes plurals, continuous tenses, and common affixes.
 */
export function normalizeWord(word: string): string {
  if (word.length <= 3) return word;

  let w = word.toLowerCase();

  // Common replacements for semantic equivalence in FAQ inquiries
  if (w === 'create' || w === 'creating' || w === 'creation' || w === 'signup' || w === 'registering' || w === 'registration') {
    return 'regist';
  }
  if (w === 'login' || w === 'logging' || w === 'signin' || w === 'sign-in') {
    return 'login';
  }
  if (w === 'orders' || w === 'ordering' || w === 'ordered') {
    return 'order';
  }
  if (w === 'payments' || w === 'paying' || w === 'paid') {
    return 'pay';
  }
  if (w === 'track' || w === 'tracking' || w === 'tracked') {
    return 'track';
  }
  if (w === 'returns' || w === 'returning' || w === 'returned') {
    return 'return';
  }
  if (w === 'refunds' || w === 'refunding' || w === 'refunded') {
    return 'refund';
  }
  if (w === 'ship' || w === 'shipping' || w === 'shipped' || w === 'shipment' || w === 'delivery' || w === 'delivering' || w === 'delivered') {
    return 'ship';
  }
  if (w === 'prices' || w === 'pricing' || w === 'costs' || w === 'costing') {
    return 'price';
  }
  if (w === 'subscriptions' || w === 'subscribing' || w === 'subscribed') {
    return 'subscrib';
  }

  // General morphological stripping
  if (w.endsWith('ies') && w.length > 4) {
    return w.slice(0, -3) + 'y';
  }
  if (w.endsWith('ing') && w.length > 5) {
    w = w.slice(0, -3);
    if (w.endsWith('dd') || w.endsWith('tt') || w.endsWith('pp') || w.endsWith('mm')) {
      w = w.slice(0, -1);
    }
    return w;
  }
  if (w.endsWith('ed') && w.length > 4) {
    w = w.slice(0, -2);
    if (w.endsWith('d') || w.endsWith('t')) {
      w = w.slice(0, -1);
    }
    return w;
  }
  if (w.endsWith('es') && w.length > 4) {
    return w.slice(0, -2);
  }
  if (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) {
    return w.slice(0, -1);
  }
  if (w.endsWith('ly') && w.length > 4) {
    return w.slice(0, -2);
  }

  return w;
}

export interface PreprocessingResult {
  raw: string;
  lowercased: string;
  cleaned: string;
  tokens: string[];
  filteredTokens: string[];
  normalizedTokens: string[];
  keywords: string[];
}

/**
 * Full 6-Step NLP Preprocessing Pipeline:
 * Step 1: Lowercase conversion
 * Step 2: Remove unnecessary punctuation and special characters
 * Step 3: Tokenize text into individual words
 * Step 4: Remove common stop words
 * Step 5: Normalize words (Stemming)
 * Step 6: Extract important keywords
 */
export function preprocessText(text: string): PreprocessingResult {
  const raw = text || '';

  // Step 1: Convert text to lowercase
  const lowercased = raw.toLowerCase().trim();

  // Step 2: Remove unnecessary punctuation and special characters (keeping alphanumerics and hyphens)
  const cleaned = lowercased
    .replace(/[^\w\s-]/g, ' ')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Step 3: Tokenize text into individual words
  const rawTokens = cleaned.length > 0 ? cleaned.split(/\s+/) : [];

  // Step 4: Remove common stop words (filtering words <= 1 char unless numeric or meaningful)
  const filteredTokens = rawTokens.filter((token) => {
    if (token.length <= 1 && !/^\d+$/.test(token)) return false;
    return !STOP_WORDS.has(token);
  });

  // Step 5: Normalize words where appropriate
  const normalizedTokens = filteredTokens.map(normalizeWord);

  // Step 6: Extract important keywords (frequency and length ranked unique tokens)
  const frequencyMap = new Map<string, number>();
  normalizedTokens.forEach((t) => {
    frequencyMap.set(t, (frequencyMap.get(t) || 0) + 1);
  });

  const keywords = Array.from(frequencyMap.keys())
    .sort((a, b) => (frequencyMap.get(b) || 0) - (frequencyMap.get(a) || 0) || b.length - a.length);

  return {
    raw,
    lowercased,
    cleaned,
    tokens: rawTokens,
    filteredTokens,
    normalizedTokens,
    keywords,
  };
}
