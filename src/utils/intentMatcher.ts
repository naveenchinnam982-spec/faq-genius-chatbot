import { FAQIntentCategory, ConversationContext, FAQItem } from '../types';
import faqsData from '../data/faqs.json';

export interface IntentMatchResult {
  isIntent: boolean;
  intentCategory: FAQIntentCategory;
  response?: string;
  suggestedQuestions?: string[];
  resolvedFaq?: FAQItem;
  isFollowUp?: boolean;
}

const faqs = faqsData as FAQItem[];

/**
 * 12-Category Intent Detector & Contextual Follow-Up Handler
 */
export function matchIntent(rawText: string, context?: ConversationContext): IntentMatchResult {
  const trimmed = rawText.trim();
  const cleaned = trimmed.toLowerCase().replace(/[?!.,'’"()-]/g, ' ').replace(/\s+/g, ' ').trim();

  // -------------------------------------------------------------
  // 1. Follow-up Context Handler (when previous context is available)
  // -------------------------------------------------------------
  if (context && context.lastFaqId) {
    const followUpRes = handleFollowUpContext(cleaned, context);
    if (followUpRes) {
      return followUpRes;
    }
  }

  // -------------------------------------------------------------
  // 2. Conversational Chit-Chat: Introductions ("My name is Naveen")
  // -------------------------------------------------------------
  const namePatterns = [
    /^my name is\s+([a-zA-Z]+)(?:\s+[a-zA-Z]+)?$/i,
    /^i am\s+([a-zA-Z]+)$/i,
    /^i'm\s+([a-zA-Z]+)$/i,
    /^im\s+([a-zA-Z]+)$/i,
    /^call me\s+([a-zA-Z]+)$/i,
    /^this is\s+([a-zA-Z]+)$/i,
  ];

  for (const pattern of namePatterns) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      const candidateName = match[1].trim();
      const lowerCandidate = candidateName.toLowerCase();
      const nonNames = [
        'student', 'developer', 'designer', 'engineer', 'teacher', 'tester', 'user',
        'here', 'back', 'fine', 'ok', 'good', 'happy', 'sad', 'sorry', 'curious',
        'new', 'looking', 'wondering', 'asking', 'trying'
      ];
      if (!nonNames.includes(lowerCandidate)) {
        const capitalized = candidateName.charAt(0).toUpperCase() + candidateName.slice(1).toLowerCase();
        return {
          isIntent: true,
          intentCategory: 'greeting',
          response: `Nice to meet you, ${capitalized}! I'm FAQ Genius. I can help you find answers to frequently asked questions across accounts, payments, orders, and technical support. What would you like to know?`,
          suggestedQuestions: [
            "How do I create a new account?",
            "What payment methods are supported?",
            "How can I track my order status?",
            "What is your return policy?"
          ]
        };
      }
    }
  }

  // Student / Professional role introductions
  if (/\b(?:i am|im|i'm)\s+(?:a\s+)?student\b/i.test(cleaned)) {
    return {
      isIntent: true,
      intentCategory: 'greeting',
      response: "Nice to meet you! FAQ Genius is designed to help students, developers, and teams quickly find accurate answers without delays. What would you like to know about our services?",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "Do you provide a free trial for premium features?",
        "How do I create a new account?"
      ]
    };
  }

  // -------------------------------------------------------------
  // 3. Greetings (hi, hello, hlo, helo, hey, good morning, etc.)
  // -------------------------------------------------------------
  const directGreetings = new Set([
    'hi', 'hello', 'hey', 'hlo', 'helo', 'hii', 'heyy', 'greetings', 'howdy', 'yo', 'sup',
    'good morning', 'good afternoon', 'good evening', 'good day', 'hi there', 'hello there'
  ]);

  if (directGreetings.has(cleaned) || (/^(hello|hi|hey|hlo)\b/i.test(cleaned) && cleaned.split(' ').length <= 2)) {
    return {
      isIntent: true,
      intentCategory: 'greeting',
      response: "Hello! Welcome to FAQ Genius. How can I help you today? You can ask me any question about your account, payments, orders, shipping, or technical troubleshooting.",
      suggestedQuestions: [
        "How can I register?",
        "What payment methods are supported?",
        "How can I track my order?",
        "What is your return policy?"
      ]
    };
  }

  // -------------------------------------------------------------
  // 4. "How are you?"
  // -------------------------------------------------------------
  const howAreYouPatterns = [
    'how are you', 'how are you doing', 'hows it going', 'how are things',
    'how do you do', 'how are u', 'how r u', 'how are you today'
  ];
  if (howAreYouPatterns.includes(cleaned) || /^how are you\b/i.test(cleaned)) {
    return {
      isIntent: true,
      intentCategory: 'greeting',
      response: "I'm doing great, thank you for asking! How can I assist you with our FAQs today?",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "How do I reset my forgotten password?",
        "What is your refund policy?"
      ]
    };
  }

  // -------------------------------------------------------------
  // 5. Gratitude / "Thank you"
  // -------------------------------------------------------------
  const thanksPatterns = [
    'thank you', 'thanks', 'thx', 'thank you so much', 'thanks a lot',
    'appreciate it', 'thank u', 'many thanks', 'thankyou'
  ];
  if (thanksPatterns.includes(cleaned) || cleaned.startsWith('thank you') || cleaned.startsWith('thanks')) {
    return {
      isIntent: true,
      intentCategory: 'greeting',
      response: "You're welcome! Feel free to ask me anything about the available FAQs.",
      suggestedQuestions: [
        "What are your customer support operating hours?",
        "How do I reset my forgotten password?",
        "How do I contact human support?"
      ]
    };
  }

  // -------------------------------------------------------------
  // 6. Farewell / "Goodbye"
  // -------------------------------------------------------------
  const farewellPatterns = [
    'bye', 'goodbye', 'see you', 'see ya', 'have a nice day',
    'bye bye', 'cya', 'good night', 'farewell'
  ];
  if (farewellPatterns.includes(cleaned) || cleaned.startsWith('goodbye') || cleaned.startsWith('bye')) {
    return {
      isIntent: true,
      intentCategory: 'greeting',
      response: "Goodbye! Thank you for visiting FAQ Genius. Feel free to return anytime if you have more questions. Have a wonderful day!",
      suggestedQuestions: [
        "How can I register?",
        "What is your refund policy?"
      ]
    };
  }

  // -------------------------------------------------------------
  // 7. Casual Acknowledgments ("its ok", "ok", "cool", "got it")
  // -------------------------------------------------------------
  const acknowledgmentPatterns = [
    'its ok', 'it is ok', 'it ok', 'its okay', 'it is okay', 'thats ok', 'that is ok',
    'thats okay', 'that is okay', 'its fine', 'it is fine', 'thats fine', 'that is fine',
    'ok', 'okay', 'okk', 'k', 'alright', 'all right', 'alrite',
    'cool', 'got it', 'understood', 'sure', 'fine', 'no problem', 'np',
    'sounds good', 'great', 'awesome', 'perfect', 'nice', 'good'
  ];
  if (
    acknowledgmentPatterns.includes(cleaned) ||
    (/^(its ok|it is ok|its okay|it is okay|thats ok|that is ok|ok|okay|alright|cool|got it|sounds good)\b/i.test(cleaned) && cleaned.split(' ').length <= 3)
  ) {
    return {
      isIntent: true,
      intentCategory: 'greeting',
      response: "Glad to hear that! Please let me know whenever you have any other questions, or select a topic below to explore our FAQs.",
      suggestedQuestions: [
        "What payment methods are supported?",
        "How can I track my order status?",
        "What is your return policy?"
      ]
    };
  }

  // -------------------------------------------------------------
  // 8. Identity / "Who are you?"
  // -------------------------------------------------------------
  const identityPatterns = [
    'who are you', 'what are you', 'what is your name', 'tell me about yourself',
    'who made you', 'are you a robot', 'are you human', 'are you an ai'
  ];
  if (identityPatterns.some((p) => cleaned.includes(p))) {
    return {
      isIntent: true,
      intentCategory: 'general_information',
      response: "I'm FAQ Genius, an intelligent FAQ chatbot! I use Natural Language Processing, TF-IDF vectorization, cosine similarity, and Levenshtein fuzzy matching to instantly understand your questions and find the most relevant answers from our knowledge base.",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "How do you ensure user data privacy?",
        "What languages does FAQ Genius support?"
      ]
    };
  }

  // -------------------------------------------------------------
  // 9. Help / Menu
  // -------------------------------------------------------------
  const helpPatterns = [
    'help', 'help me', 'what can you do', 'how does this work', 'commands', 'options', 'menu', 'what can i ask'
  ];
  if (helpPatterns.includes(cleaned)) {
    return {
      isIntent: true,
      intentCategory: 'general_information',
      response: "I can answer questions across 6 core areas: General Information, Account and Registration, Products and Services, Payments and Billing, Orders and Delivery, and Technical Support. You can type any question in your own natural words!",
      suggestedQuestions: [
        "How do I reset my forgotten password?",
        "What payment methods are supported?",
        "What is your refund policy?",
        "How can I track my order?"
      ]
    };
  }

  return {
    isIntent: false,
    intentCategory: detectGeneralCategory(cleaned)
  };
}

/**
 * Handle contextual follow-up questions using prior conversation state
 */
function handleFollowUpContext(cleaned: string, context: ConversationContext): IntentMatchResult | null {
  const lastFaq = faqs.find((f) => f.id === context.lastFaqId);
  if (!lastFaq) return null;

  // Follow-up 1: Document / Requirements check after registration or account query
  if (
    lastFaq.category === 'Account and Registration' ||
    lastFaq.id === 'acc-01'
  ) {
    if (
      cleaned.includes('document') ||
      cleaned.includes('paperwork') ||
      cleaned.includes('requirement') ||
      cleaned.includes('what do i need') ||
      cleaned.includes('what is needed') ||
      cleaned.includes('is it free') ||
      cleaned.includes('how much to join')
    ) {
      return {
        isIntent: true,
        intentCategory: 'follow_up',
        isFollowUp: true,
        resolvedFaq: lastFaq,
        response: "For registration, no physical documents or paperwork are required! You only need your full name, a valid email address, and a secure password to activate your account immediately.",
        suggestedQuestions: [
          "How do I create a new account or register?",
          "How can I enable Two-Factor Authentication (2FA)?",
          "What payment methods and currencies are supported?"
        ]
      };
    }
  }

  // Follow-up 2: Payment inquiry after registration or order or pricing inquiry
  if (
    ['acc-01', 'prod-01', 'prod-02', 'ord-01'].includes(lastFaq.id)
  ) {
    if (
      cleaned === 'what about the payment' ||
      cleaned === 'what about payment' ||
      cleaned === 'how do i pay' ||
      cleaned === 'how much is it' ||
      cleaned === 'how much does it cost'
    ) {
      const payFaq = faqs.find((f) => f.id === 'pay-01')!;
      return {
        isIntent: true,
        intentCategory: 'follow_up',
        isFollowUp: true,
        resolvedFaq: payFaq,
        response: `Regarding payments: ${payFaq.answer}`,
        suggestedQuestions: [
          "What payment methods and currencies are supported?",
          "Is there a discount for annual billing versus monthly billing?",
          "What is your refund policy and how do I request a refund?"
        ]
      };
    }
  }

  // Follow-up 3: Delivery time inquiry following order tracking
  if (lastFaq.id === 'ord-01') {
    if (
      cleaned.includes('how long') ||
      cleaned.includes('when will it arrive') ||
      cleaned.includes('delivery time') ||
      cleaned.includes('how many days')
    ) {
      const deliveryFaq = faqs.find((f) => f.id === 'ord-02')!;
      return {
        isIntent: true,
        intentCategory: 'follow_up',
        isFollowUp: true,
        resolvedFaq: deliveryFaq,
        response: `Regarding delivery times: ${deliveryFaq.answer}`,
        suggestedQuestions: [
          "What are your standard and expedited delivery times?",
          "Do you ship internationally to countries worldwide?",
          "Can I modify or change my shipping address after placing an order?"
        ]
      };
    }
  }

  // Follow-up 4: Cancellation following order or subscription query
  if (
    cleaned === 'can i cancel it' ||
    cleaned === 'how do i cancel' ||
    cleaned === 'can i cancel' ||
    cleaned === 'cancel it'
  ) {
    if (lastFaq.category === 'Orders and Delivery') {
      const cancelOrd = faqs.find((f) => f.id === 'ord-05')!;
      return {
        isIntent: true,
        intentCategory: 'follow_up',
        isFollowUp: true,
        resolvedFaq: cancelOrd,
        response: `Regarding order cancellation: ${cancelOrd.answer}`,
        suggestedQuestions: [
          "How do I cancel an existing order?",
          "What is your return policy and how do returns work?"
        ]
      };
    }
    if (lastFaq.category === 'Payments and Billing' || lastFaq.category === 'Products and Services') {
      const cancelSub = faqs.find((f) => f.id === 'pay-06')!;
      return {
        isIntent: true,
        intentCategory: 'follow_up',
        isFollowUp: true,
        resolvedFaq: cancelSub,
        response: `Regarding subscription cancellation: ${cancelSub.answer}`,
        suggestedQuestions: [
          "How do I cancel my subscription?",
          "What is your refund policy and how do I request a refund?"
        ]
      };
    }
  }

  // Follow-up 5: Return window inquiry following return policy
  if (lastFaq.id === 'ord-07') {
    if (
      cleaned.includes('how many days') ||
      cleaned.includes('time limit') ||
      cleaned.includes('deadline')
    ) {
      return {
        isIntent: true,
        intentCategory: 'follow_up',
        isFollowUp: true,
        resolvedFaq: lastFaq,
        response: "You have 30 days from the date of physical delivery to return eligible products in their original packaging and unused condition.",
        suggestedQuestions: [
          "What is your return policy and how do returns work?",
          "What should I do if my items arrive damaged or missing?",
          "What is your refund policy and how do I request a refund?"
        ]
      };
    }
  }

  return null;
}

/**
 * Classifies a user query into one of the 12 specified intent categories
 */
export function detectGeneralCategory(cleaned: string): FAQIntentCategory {
  const c = cleaned.toLowerCase();

  // Registration & Account
  if (
    c.includes('regist') ||
    c.includes('sign up') ||
    c.includes('signup') ||
    c.includes('join') ||
    c.includes('enroll') ||
    (c.includes('account') && (c.includes('create') || c.includes('open') || c.includes('new') || c.includes('avatar') || c.includes('profile') || c.includes('name') || c.includes('merge')))
  ) {
    return 'registration_account';
  }

  // Login & Authentication
  if (
    c.includes('password') ||
    c.includes('passcode') ||
    c.includes('passwrd') ||
    c.includes('login') ||
    c.includes('log in') ||
    c.includes('sign in') ||
    c.includes('signin') ||
    c.includes('2fa') ||
    c.includes('two factor') ||
    c.includes('two-factor') ||
    c.includes('auth') ||
    c.includes('locked') ||
    c.includes('suspended')
  ) {
    return 'login_authentication';
  }

  // Returns & Refunds
  if (
    c.includes('return') ||
    c.includes('refund') ||
    c.includes('money back') ||
    c.includes('send back') ||
    c.includes('reimburse') ||
    c.includes('rma') ||
    c.includes('exchange')
  ) {
    return 'returns_refunds';
  }

  // Orders & Tracking
  if (
    c.includes('track') ||
    c.includes('order status') ||
    c.includes('tracking') ||
    (c.includes('order') && (c.includes('where') || c.includes('status') || c.includes('cancel') || c.includes('located') || c.includes('find')))
  ) {
    return 'orders_tracking';
  }

  // Delivery & Shipping
  if (
    c.includes('delivery') ||
    c.includes('shipping') ||
    c.includes('ship') ||
    c.includes('courier') ||
    c.includes('international') ||
    c.includes('worldwide') ||
    c.includes('free shipping') ||
    c.includes('expedited')
  ) {
    return 'delivery_shipping';
  }

  // Payment & Billing
  if (
    c.includes('pay') ||
    c.includes('card') ||
    c.includes('upi') ||
    c.includes('invoice') ||
    c.includes('receipt') ||
    c.includes('billing') ||
    c.includes('bill') ||
    c.includes('charge') ||
    c.includes('vat') ||
    c.includes('gst') ||
    c.includes('tax') ||
    c.includes('subscription') ||
    c.includes('pricing') ||
    c.includes('annual discount') ||
    c.includes('discount')
  ) {
    return 'payment_billing';
  }

  // Privacy & Security
  if (
    c.includes('privacy') ||
    c.includes('gdpr') ||
    c.includes('ccpa') ||
    c.includes('erase') ||
    c.includes('delete account') ||
    c.includes('protection') ||
    c.includes('data security')
  ) {
    return 'privacy_security';
  }

  // Technical Support
  if (
    c.includes('cache') ||
    c.includes('cookie') ||
    c.includes('404') ||
    c.includes('500') ||
    c.includes('bug') ||
    c.includes('glitch') ||
    c.includes('error') ||
    c.includes('webhook') ||
    c.includes('export data') ||
    c.includes('slow') ||
    c.includes('lagging') ||
    c.includes('typo')
  ) {
    return 'technical_support';
  }

  // General Information
  if (
    c.includes('faq genius') ||
    c.includes('hours') ||
    c.includes('office') ||
    c.includes('headquarter') ||
    c.includes('human') ||
    c.includes('support team') ||
    c.includes('languages') ||
    c.includes('open source') ||
    c.includes('integrate')
  ) {
    return 'general_information';
  }

  return 'unknown_unrelated';
}
