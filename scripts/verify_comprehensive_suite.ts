import { defaultFAQMatcher } from '../src/utils/faqMatcher';
import { ConversationContext } from '../src/types';
import faqsData from '../src/data/faqs.json';

interface ComprehensiveTest {
  id: number;
  categoryLetter: string;
  categoryName: string;
  input: string;
  context?: ConversationContext;
  expectedFaqId?: string;
  expectedIntent?: string;
  mustReject?: boolean;
  isAmbiguous?: boolean;
  notes: string;
}

const faqs = faqsData;

const testSuite: ComprehensiveTest[] = [
  // A. EXACT QUESTIONS
  {
    id: 1,
    categoryLetter: "A",
    categoryName: "Exact Questions",
    input: "How do I create a new account or register?",
    expectedFaqId: "acc-01",
    expectedIntent: "registration_account",
    notes: "Stored FAQ question exact match"
  },
  {
    id: 2,
    categoryLetter: "A",
    categoryName: "Exact Questions",
    input: "What payment methods and currencies are supported?",
    expectedFaqId: "pay-01",
    expectedIntent: "payment_billing",
    notes: "Stored FAQ question exact match"
  },
  {
    id: 3,
    categoryLetter: "A",
    categoryName: "Exact Questions",
    input: "How can I track my order status?",
    expectedFaqId: "ord-01",
    expectedIntent: "orders_tracking",
    notes: "Stored FAQ question exact match"
  },
  {
    id: 4,
    categoryLetter: "A",
    categoryName: "Exact Questions",
    input: "What is your return policy and how do returns work?",
    expectedFaqId: "ord-07",
    expectedIntent: "returns_refunds",
    notes: "Stored FAQ question exact match"
  },
  {
    id: 5,
    categoryLetter: "A",
    categoryName: "Exact Questions",
    input: "How do I troubleshoot login issues or authentication errors?",
    expectedFaqId: "tech-01",
    expectedIntent: "login_authentication",
    notes: "Stored FAQ question exact match"
  },

  // B. PARAPHRASED QUESTIONS
  {
    id: 6,
    categoryLetter: "B",
    categoryName: "Paraphrased Questions",
    input: "How can I register?",
    expectedFaqId: "acc-01",
    notes: "Paraphrase of account creation"
  },
  {
    id: 7,
    categoryLetter: "B",
    categoryName: "Paraphrased Questions",
    input: "I want to sign up.",
    expectedFaqId: "acc-01",
    notes: "Declarative sign-up phrase"
  },
  {
    id: 8,
    categoryLetter: "B",
    categoryName: "Paraphrased Questions",
    input: "Can I pay using UPI?",
    expectedFaqId: "pay-01",
    notes: "Specific payment method query"
  },
  {
    id: 9,
    categoryLetter: "B",
    categoryName: "Paraphrased Questions",
    input: "Where is my order located right now?",
    expectedFaqId: "ord-01",
    notes: "Colloquial package location tracking"
  },
  {
    id: 10,
    categoryLetter: "B",
    categoryName: "Paraphrased Questions",
    input: "How to get a refund?",
    expectedFaqId: "pay-05",
    notes: "Direct refund policy inquiry"
  },

  // C. SPELLING ERRORS & TYPOS
  {
    id: 11,
    categoryLetter: "C",
    categoryName: "Spelling Errors & Typos",
    input: "How can I regster?",
    expectedFaqId: "acc-01",
    notes: "Typo: regster -> register"
  },
  {
    id: 12,
    categoryLetter: "C",
    categoryName: "Spelling Errors & Typos",
    input: "Wat payment methods are suported?",
    expectedFaqId: "pay-01",
    notes: "Typos: Wat -> What, suported -> supported"
  },
  {
    id: 13,
    categoryLetter: "C",
    categoryName: "Spelling Errors & Typos",
    input: "how to resett my passwrd",
    expectedFaqId: "acc-02",
    notes: "Typos: resett -> reset, passwrd -> password"
  },
  {
    id: 14,
    categoryLetter: "C",
    categoryName: "Spelling Errors & Typos",
    input: "trakc my pakage",
    expectedFaqId: "ord-01",
    notes: "Typos: trakc -> track, pakage -> package"
  },
  {
    id: 15,
    categoryLetter: "C",
    categoryName: "Spelling Errors & Typos",
    input: "how to cancl my subscripiton",
    expectedFaqId: "pay-06",
    notes: "Typos: cancl -> cancel, subscripiton -> subscription"
  },

  // D. SHORT QUESTIONS
  {
    id: 16,
    categoryLetter: "D",
    categoryName: "Short Questions",
    input: "Registration?",
    expectedFaqId: "acc-01",
    notes: "Single-word account creation inquiry"
  },
  {
    id: 17,
    categoryLetter: "D",
    categoryName: "Short Questions",
    input: "Refund?",
    expectedFaqId: "pay-05",
    notes: "Single-word refund inquiry"
  },
  {
    id: 18,
    categoryLetter: "D",
    categoryName: "Short Questions",
    input: "Order status?",
    expectedFaqId: "ord-01",
    notes: "Two-word tracking inquiry"
  },
  {
    id: 19,
    categoryLetter: "D",
    categoryName: "Short Questions",
    input: "Password?",
    expectedFaqId: "acc-02",
    notes: "Single-word password reset inquiry"
  },
  {
    id: 20,
    categoryLetter: "D",
    categoryName: "Short Questions",
    input: "Return policy?",
    expectedFaqId: "ord-07",
    notes: "Two-word return policy inquiry"
  },

  // E. LONG QUESTIONS
  {
    id: 21,
    categoryLetter: "E",
    categoryName: "Long Questions",
    input: "I recently purchased something and want to know how I can check where my order is currently located.",
    expectedFaqId: "ord-01",
    notes: "Extended multi-clause order tracking query"
  },
  {
    id: 22,
    categoryLetter: "E",
    categoryName: "Long Questions",
    input: "I am wondering if there is any annual discount available if I choose to pay for a full year upfront instead of monthly charges.",
    expectedFaqId: "pay-03",
    notes: "Detailed annual billing discount query"
  },
  {
    id: 23,
    categoryLetter: "E",
    categoryName: "Long Questions",
    input: "I need to know what steps are required to permanently erase all my personal account records and user details in compliance with data privacy regulations.",
    expectedFaqId: "acc-05",
    notes: "Formal GDPR account deletion query"
  },

  // F. NATURAL LANGUAGE EXPRESSIONS
  {
    id: 24,
    categoryLetter: "F",
    categoryName: "Natural Language",
    input: "I bought a product but I am not happy with it. Can I return it?",
    expectedFaqId: "ord-07",
    notes: "Conversational unsatisfied customer return"
  },
  {
    id: 25,
    categoryLetter: "F",
    categoryName: "Natural Language",
    input: "Can I send back an item?",
    expectedFaqId: "ord-07",
    notes: "Colloquial 'send back' synonym for return"
  },
  {
    id: 26,
    categoryLetter: "F",
    categoryName: "Natural Language",
    input: "I locked myself out of my account because I forgot the password and need to get back in.",
    expectedFaqId: "acc-02",
    notes: "Natural narrative password lockout"
  },

  // G. GREETINGS & CASUAL MESSAGES
  {
    id: 27,
    categoryLetter: "G",
    categoryName: "Greetings & Casual Messages",
    input: "hi",
    expectedIntent: "greeting",
    notes: "Standard greeting"
  },
  {
    id: 28,
    categoryLetter: "G",
    categoryName: "Greetings & Casual Messages",
    input: "hello",
    expectedIntent: "greeting",
    notes: "Standard greeting"
  },
  {
    id: 29,
    categoryLetter: "G",
    categoryName: "Greetings & Casual Messages",
    input: "hlo",
    expectedIntent: "greeting",
    notes: "Slang greeting"
  },
  {
    id: 30,
    categoryLetter: "G",
    categoryName: "Greetings & Casual Messages",
    input: "hey",
    expectedIntent: "greeting",
    notes: "Informal greeting"
  },
  {
    id: 31,
    categoryLetter: "G",
    categoryName: "Greetings & Casual Messages",
    input: "good morning",
    expectedIntent: "greeting",
    notes: "Time-of-day greeting"
  },
  {
    id: 32,
    categoryLetter: "G",
    categoryName: "Greetings & Casual Messages",
    input: "My name is Naveen",
    expectedIntent: "greeting",
    notes: "User personal introduction"
  },
  {
    id: 33,
    categoryLetter: "G",
    categoryName: "Greetings & Casual Messages",
    input: "its ok",
    expectedIntent: "greeting",
    notes: "Casual conversational acknowledgment"
  },

  // H. CONTEXT-AWARE FOLLOW-UP QUESTIONS
  {
    id: 34,
    categoryLetter: "H",
    categoryName: "Follow-Up Questions",
    input: "What documents are required?",
    context: {
      lastFaqId: "acc-01",
      lastCategory: "Account and Registration",
      lastQuery: "How can I register?"
    },
    expectedFaqId: "acc-01",
    notes: "Follow-up after registration question"
  },
  {
    id: 35,
    categoryLetter: "H",
    categoryName: "Follow-Up Questions",
    input: "What about the payment?",
    context: {
      lastFaqId: "acc-01",
      lastCategory: "Account and Registration",
      lastQuery: "How can I register?"
    },
    expectedFaqId: "pay-01",
    notes: "Contextual pivot to payment methods"
  },
  {
    id: 36,
    categoryLetter: "H",
    categoryName: "Follow-Up Questions",
    input: "How long does it take?",
    context: {
      lastFaqId: "ord-01",
      lastCategory: "Orders and Delivery",
      lastQuery: "How can I track my order?"
    },
    expectedFaqId: "ord-02",
    notes: "Delivery time follow-up after tracking"
  },
  {
    id: 37,
    categoryLetter: "H",
    categoryName: "Follow-Up Questions",
    input: "How many days do I have?",
    context: {
      lastFaqId: "ord-07",
      lastCategory: "Orders and Delivery",
      lastQuery: "What is your return policy?"
    },
    expectedFaqId: "ord-07",
    notes: "Return window follow-up after return policy"
  },

  // I. UNRELATED QUESTIONS (Strict Fallback)
  {
    id: 38,
    categoryLetter: "I",
    categoryName: "Unrelated Questions",
    input: "Who will win the next cricket match?",
    mustReject: true,
    notes: "Sports query completely unrelated to FAQs"
  },
  {
    id: 39,
    categoryLetter: "I",
    categoryName: "Unrelated Questions",
    input: "What is the weather on Mars?",
    mustReject: true,
    notes: "Space / weather query unrelated to FAQs"
  },
  {
    id: 40,
    categoryLetter: "I",
    categoryName: "Unrelated Questions",
    input: "Tell me a funny joke",
    mustReject: true,
    notes: "Entertainment request unrelated to FAQs"
  },

  // J. AMBIGUOUS QUESTIONS
  {
    id: 41,
    categoryLetter: "J",
    categoryName: "Ambiguous Questions",
    input: "How do I cancel?",
    expectedFaqId: "pay-06",
    isAmbiguous: true,
    notes: "Matches cancellation domain with related suggestions"
  },
  {
    id: 42,
    categoryLetter: "J",
    categoryName: "Ambiguous Questions",
    input: "Pricing options?",
    expectedFaqId: "prod-01",
    isAmbiguous: true,
    notes: "General pricing inquiry matching subscription tiers"
  }
];

console.log("===============================================================================");
console.log("       FAQ GENIUS – COMPLETE 10-CATEGORY SYSTEM VERIFICATION AUDIT            ");
console.log("===============================================================================\n");

let passedCount = 0;
const totalCount = testSuite.length;
const testResults: any[] = [];

for (const t of testSuite) {
  const result = defaultFAQMatcher.matchQuestion(t.input, t.context);

  let isCorrect = false;
  let reason = "";

  if (t.mustReject) {
    if (result.method === 'fallback' && result.score === 0 && result.faq === null) {
      isCorrect = true;
    } else {
      reason = `Expected fallback rejection, got ${result.method} with score ${result.score}`;
    }
  } else if (t.expectedIntent === 'greeting') {
    if (result.method === 'intent' && result.replyText && result.replyText.length > 0) {
      isCorrect = true;
    } else {
      reason = `Expected greeting intent, got ${result.method}`;
    }
  } else if (t.expectedFaqId) {
    const isIdMatch = result.faq?.id === t.expectedFaqId;
    const isScoreValid = t.categoryLetter === 'A' 
      ? result.score === 1.0 
      : (result.score >= 0.55 && result.score < 1.0);

    if (isIdMatch && isScoreValid) {
      isCorrect = true;
    } else if (!isIdMatch) {
      reason = `Matched FAQ ID ${result.faq?.id} instead of expected ${t.expectedFaqId}`;
    } else if (!isScoreValid) {
      reason = `Score ${result.score} failed calibration (expected ${t.categoryLetter === 'A' ? '1.0' : '0.55 - 0.95'})`;
    }
  }

  if (isCorrect) passedCount++;

  const matchedFaqObj = result.faq || (result.intentCategory === 'follow_up' && t.context?.lastFaqId ? faqs.find(f => f.id === t.context?.lastFaqId) : null);
  const expectedFaqObj = t.expectedFaqId ? faqs.find(f => f.id === t.expectedFaqId) : null;

  testResults.push({
    ID: t.id,
    Cat: `[${t.categoryLetter}] ${t.categoryName}`,
    Input: t.input,
    Intent: result.intentCategory || "general",
    MatchedFaq: result.faq ? `${result.faq.id}` : (result.method === 'intent' ? 'CHITCHAT' : 'NONE'),
    Score: `${Math.round(result.score * 100)}%`,
    Method: result.method,
    Status: isCorrect ? "PASS" : "FAIL",
    Reason: reason || "CORRECT",
    ReturnedSnippet: (result.replyText || "").slice(0, 45) + "..."
  });
}

console.table(testResults);
console.log(`\n===============================================================================`);
console.log(`TEST SUMMARY: ${passedCount} / ${totalCount} PASSED (${Math.round((passedCount / totalCount) * 100)}%)`);
console.log(`===============================================================================\n`);

if (passedCount === totalCount) {
  console.log("VERIFICATION STATUS: ALL 10 TEST CATEGORIES VERIFIED 100% OPERATIONAL!");
  process.exit(0);
} else {
  console.error("VERIFICATION STATUS: FAILURES DETECTED IN TEST SUITE.");
  process.exit(1);
}
