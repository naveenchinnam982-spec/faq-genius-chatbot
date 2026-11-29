import { defaultFAQMatcher } from '../src/utils/faqMatcher';
import { preprocessText } from '../src/utils/preprocessText';
import { TfidfVectorizer } from '../src/utils/tfidf';
import { calculateCosineSimilarity } from '../src/utils/cosineSimilarity';
import { matchIntent } from '../src/utils/intentMatcher';
import { calculateLevenshteinDistance, calculateLevenshteinSimilarity } from '../src/utils/levenshtein';

interface TestCase {
  category: string;
  input: string;
  expectedMethod: 'exact' | 'tfidf' | 'fuzzy' | 'intent' | 'fallback' | 'any_match';
  expectedFaqId?: string;
  expectedIntent?: string;
  mustReject?: boolean;
  notes: string;
}

const testCases: TestCase[] = [
  // 1. Exact FAQ question matching
  {
    category: "Exact FAQ Matching",
    input: "How do I create a new account or register?",
    expectedMethod: "exact",
    expectedFaqId: "acc-01",
    notes: "Identical to stored FAQ question"
  },
  {
    category: "Exact FAQ Matching",
    input: "What payment methods and currencies are supported?",
    expectedMethod: "exact",
    expectedFaqId: "pay-01",
    notes: "Identical to stored FAQ question"
  },
  {
    category: "Exact FAQ Matching",
    input: "How can I track my order status?",
    expectedMethod: "exact",
    expectedFaqId: "ord-01",
    notes: "Identical to stored FAQ question"
  },
  {
    category: "Exact FAQ Matching",
    input: "What is your return policy and how do returns work?",
    expectedMethod: "exact",
    expectedFaqId: "ord-07",
    notes: "Identical to stored FAQ question"
  },

  // 2. Paraphrased / Different Words
  {
    category: "Questions in Different Words",
    input: "How can I register?",
    expectedMethod: "tfidf",
    expectedFaqId: "acc-01",
    notes: "Paraphrased account creation query"
  },
  {
    category: "Questions in Different Words",
    input: "I want to sign up.",
    expectedMethod: "tfidf",
    expectedFaqId: "acc-01",
    notes: "Natural sign up statement"
  },
  {
    category: "Questions in Different Words",
    input: "How can I open a new account?",
    expectedMethod: "tfidf",
    expectedFaqId: "acc-01",
    notes: "Synonym open account query"
  },
  {
    category: "Questions in Different Words",
    input: "Can I pay using UPI?",
    expectedMethod: "tfidf",
    expectedFaqId: "pay-01",
    notes: "Specific payment method query"
  },
  {
    category: "Questions in Different Words",
    input: "Do you accept credit cards?",
    expectedMethod: "tfidf",
    expectedFaqId: "pay-01",
    notes: "Payment card acceptance inquiry"
  },
  {
    category: "Questions in Different Words",
    input: "Where is my order?",
    expectedMethod: "tfidf",
    expectedFaqId: "ord-01",
    notes: "Informal order location tracking"
  },
  {
    category: "Questions in Different Words",
    input: "How to get a refund?",
    expectedMethod: "tfidf",
    expectedFaqId: "pay-05",
    notes: "Refund policy query"
  },
  {
    category: "Questions in Different Words",
    input: "I forgot my password",
    expectedMethod: "tfidf",
    expectedFaqId: "acc-02",
    notes: "Password recovery query"
  },

  // 3. Spelling Mistakes / Typos (Fuzzy Matching via Levenshtein & Fuse.js)
  {
    category: "Spelling Mistakes & Typos",
    input: "how to resett my passwrd",
    expectedMethod: "any_match",
    expectedFaqId: "acc-02",
    notes: "Typos: resett -> reset, passwrd -> password"
  },
  {
    category: "Spelling Mistakes & Typos",
    input: "trakc my pakage",
    expectedMethod: "any_match",
    expectedFaqId: "ord-01",
    notes: "Typos: trakc -> track, pakage -> package"
  },
  {
    category: "Spelling Mistakes & Typos",
    input: "what pyment methds do u suprt",
    expectedMethod: "any_match",
    expectedFaqId: "pay-01",
    notes: "Multiple typos: pyment, methds, suprt"
  },
  {
    category: "Spelling Mistakes & Typos",
    input: "how to cancl my subscripiton",
    expectedMethod: "any_match",
    expectedFaqId: "pay-06",
    notes: "Typos: cancl -> cancel, subscripiton -> subscription"
  },

  // 4. Case Variations (Uppercase / Mixed)
  {
    category: "Case Sensitivity (Uppercase / Mixed)",
    input: "WHAT PAYMENT METHODS AND CURRENCIES ARE SUPPORTED?",
    expectedMethod: "exact",
    expectedFaqId: "pay-01",
    notes: "All uppercase exact question"
  },
  {
    category: "Case Sensitivity (Uppercase / Mixed)",
    input: "hOw Do I rEgIsTeR?",
    expectedMethod: "tfidf",
    expectedFaqId: "acc-01",
    notes: "Mixed alternating case"
  },
  {
    category: "Case Sensitivity (Uppercase / Mixed)",
    input: "WHERE IS MY ORDER SHIPMENT?",
    expectedMethod: "tfidf",
    expectedFaqId: "ord-01",
    notes: "All uppercase rephrased query"
  },

  // 5. Unnecessary Punctuation
  {
    category: "Unnecessary Punctuation",
    input: "How can I track my order???!!...",
    expectedMethod: "tfidf",
    expectedFaqId: "ord-01",
    notes: "Excessive trailing punctuation"
  },
  {
    category: "Unnecessary Punctuation",
    input: "¿¿¿What is FAQ Genius and how does it work???!!!",
    expectedMethod: "exact",
    expectedFaqId: "gen-01",
    notes: "Inverted question marks and exclamation points"
  },
  {
    category: "Unnecessary Punctuation",
    input: "...can I pay with UPI??...",
    expectedMethod: "tfidf",
    expectedFaqId: "pay-01",
    notes: "Leading and trailing ellipsis and punctuation"
  },

  // 6. Conversational Chit-Chat & Introductions
  {
    category: "Conversational Intent",
    input: "My name is Naveen",
    expectedMethod: "intent",
    expectedIntent: "introduction",
    notes: "Name introduction"
  },
  {
    category: "Conversational Intent",
    input: "its ok",
    expectedMethod: "intent",
    expectedIntent: "acknowledgment",
    notes: "Casual acknowledgment"
  },
  {
    category: "Conversational Intent",
    input: "it's ok",
    expectedMethod: "intent",
    expectedIntent: "acknowledgment",
    notes: "Contraction acknowledgment"
  },
  {
    category: "Conversational Intent",
    input: "Hi",
    expectedMethod: "intent",
    expectedIntent: "greeting",
    notes: "Simple greeting"
  },
  {
    category: "Conversational Intent",
    input: "How are you?",
    expectedMethod: "intent",
    expectedIntent: "how_are_you",
    notes: "Social inquiry"
  },
  {
    category: "Conversational Intent",
    input: "Thank you",
    expectedMethod: "intent",
    expectedIntent: "gratitude",
    notes: "Polite gratitude"
  },
  {
    category: "Conversational Intent",
    input: "Goodbye",
    expectedMethod: "intent",
    expectedIntent: "farewell",
    notes: "Farewell"
  },

  // 7. Completely Unrelated Questions (Rejection Fallback)
  {
    category: "Completely Unrelated Questions",
    input: "What is the weather today?",
    expectedMethod: "fallback",
    mustReject: true,
    notes: "Weather inquiry completely unrelated to FAQs"
  },
  {
    category: "Completely Unrelated Questions",
    input: "Tell me a joke",
    expectedMethod: "fallback",
    mustReject: true,
    notes: "Entertainment request unrelated to FAQs"
  },
  {
    category: "Completely Unrelated Questions",
    input: "I like cricket",
    expectedMethod: "fallback",
    mustReject: true,
    notes: "Sports hobby statement unrelated to FAQs"
  },
  {
    category: "Completely Unrelated Questions",
    input: "Who won the football world cup?",
    expectedMethod: "fallback",
    mustReject: true,
    notes: "Sports trivia query unrelated to FAQs"
  },

  // 8. Empty or Special Character Input
  {
    category: "Empty User Input",
    input: "",
    expectedMethod: "fallback",
    mustReject: true,
    notes: "Completely empty string"
  },
  {
    category: "Empty User Input",
    input: "   ",
    expectedMethod: "fallback",
    mustReject: true,
    notes: "Whitespace only string"
  },
  {
    category: "Empty User Input",
    input: "???!!!",
    expectedMethod: "fallback",
    mustReject: true,
    notes: "Punctuation only with zero meaningful tokens"
  }
];

console.log("=== RUNNING FAQ GENIUS VERIFICATION SUITE ===");
let passedCount = 0;
let totalCount = testCases.length;

const resultsTable: any[] = [];

for (const tc of testCases) {
  const res = defaultFAQMatcher.matchQuestion(tc.input);

  let passed = false;
  let reason = "";

  if (tc.mustReject) {
    if (res.method === 'fallback' && res.score === 0 && res.faq === null) {
      passed = true;
    } else {
      reason = `Expected fallback rejection, got ${res.method} with score ${res.score}`;
    }
  } else if (tc.expectedMethod === 'intent') {
    if (res.method === 'intent' && res.replyText && res.replyText.length > 0) {
      passed = true;
    } else {
      reason = `Expected intent method, got ${res.method}`;
    }
  } else if (tc.expectedFaqId) {
    const isCorrectFaq = res.faq?.id === tc.expectedFaqId;
    let isMethodValid = false;
    if (tc.expectedMethod === 'exact') {
      isMethodValid = res.method === 'exact';
    } else if (tc.expectedMethod === 'any_match') {
      isMethodValid = res.method === 'tfidf' || res.method === 'fuzzy';
    } else {
      isMethodValid = res.method === tc.expectedMethod || res.method === 'fuzzy' || res.method === 'tfidf';
    }

    const isScoreAuthentic = tc.expectedMethod === 'exact' 
      ? res.score === 1.0 
      : (res.score >= 0.55 && res.score < 1.0); // No fake 100% for non-exact!

    if (isCorrectFaq && isMethodValid && isScoreAuthentic) {
      passed = true;
    } else {
      reason = `FaqId: ${res.faq?.id} (expected ${tc.expectedFaqId}), score: ${res.score}, method: ${res.method}`;
    }
  }

  if (passed) passedCount++;

  resultsTable.push({
    Category: tc.category,
    Input: tc.input || "(empty)",
    MatchedFaqId: res.faq?.id || "N/A",
    Method: res.method,
    Score: `${Math.round(res.score * 100)}%`,
    Status: passed ? "PASS" : "FAIL",
    Reason: reason || "OK",
    ReplySnippet: res.replyText.slice(0, 60) + "..."
  });
}

console.table(resultsTable);
console.log(`\nVerification Complete: ${passedCount} / ${totalCount} PASSED (${Math.round((passedCount/totalCount)*100)}%)`);

if (passedCount === totalCount) {
  console.log("ALL TESTS PASSED SUCCESSFULLY!");
  process.exit(0);
} else {
  console.error("SOME TESTS FAILED!");
  process.exit(1);
}
