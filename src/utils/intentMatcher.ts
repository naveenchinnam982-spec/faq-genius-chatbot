export interface IntentMatchResult {
  isIntent: boolean;
  intentType?: 'greeting' | 'identity' | 'gratitude' | 'farewell' | 'help' | 'weather' | 'smalltalk';
  response?: string;
  suggestedQuestions?: string[];
}

/**
 * Conversational intent patterns and natural responses.
 * Detects common greeting, identity, gratitude, help, and out-of-domain queries
 * to provide a smooth, engaging conversational flow.
 */
export function matchIntent(rawText: string): IntentMatchResult {
  const text = rawText.trim().toLowerCase().replace(/[?!.,]/g, '');

  // 1. Greetings
  const greetings = [
    'hi', 'hello', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening',
    'howdy', 'yo', 'sup', 'hi there', 'hello there'
  ];
  if (greetings.includes(text) || /^hello\b|^hi\b|^hey\b/i.test(text) && text.split(' ').length <= 3) {
    return {
      isIntent: true,
      intentType: 'greeting',
      response: "Hello! Welcome to FAQ Genius. I am your smart AI-powered assistant. How can I help you today? You can ask about our plans, account setup, payment methods, order tracking, or technical support.",
      suggestedQuestions: [
        "How do I create a new account?",
        "What payment methods are supported?",
        "How can I track my order status?",
        "What is your return policy?"
      ]
    };
  }

  // 2. Identity / "Who are you"
  const identityPatterns = [
    'who are you', 'what are you', 'what is your name', 'tell me about yourself',
    'who made you', 'are you a robot', 'are you human', 'are you an ai'
  ];
  if (identityPatterns.some(p => text.includes(p))) {
    return {
      isIntent: true,
      intentType: 'identity',
      response: "I'm FAQ Genius, an intelligent FAQ chatbot! I use Natural Language Processing (NLP), TF-IDF vectorization, cosine similarity, and fuzzy matching to instantly understand your questions and find the most accurate answers from our knowledge base.",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "How do you ensure user data privacy?",
        "What languages does FAQ Genius support?"
      ]
    };
  }

  // 3. Gratitude / Thanks
  const thanksPatterns = [
    'thanks', 'thank you', 'thx', 'thank you so much', 'appreciate it',
    'great thanks', 'many thanks', 'awesome thanks', 'that helped'
  ];
  if (thanksPatterns.includes(text) || text.startsWith('thank you') || text.startsWith('thanks')) {
    return {
      isIntent: true,
      intentType: 'gratitude',
      response: "You're very welcome! I'm glad I could help. Is there anything else you would like to know about our products, billing, or services?",
      suggestedQuestions: [
        "What are your customer support operating hours?",
        "How do I reset my forgotten password?",
        "How do I contact human support?"
      ]
    };
  }

  // 4. Farewell / Goodbye
  const farewellPatterns = [
    'bye', 'goodbye', 'see you', 'see ya', 'have a nice day', 'bye bye', 'cya', 'good night'
  ];
  if (farewellPatterns.includes(text) || text.startsWith('goodbye') || text.startsWith('bye')) {
    return {
      isIntent: true,
      intentType: 'farewell',
      response: "Goodbye! Thank you for visiting FAQ Genius. Feel free to return anytime if you have more questions. Have a wonderful day!",
      suggestedQuestions: [
        "Explore FAQ Categories",
        "Contact our support team"
      ]
    };
  }

  // 5. Help / Capabilities
  const helpPatterns = [
    'help', 'help me', 'what can you do', 'how does this work', 'commands', 'options', 'menu'
  ];
  if (helpPatterns.includes(text) || text === 'what can i ask' || text === 'show help') {
    return {
      isIntent: true,
      intentType: 'help',
      response: "I can answer inquiries across 6 main areas: General Information, Account and Registration, Products and Services, Payments and Billing, Orders and Delivery, and Technical Support. You can type any question in your own natural words!",
      suggestedQuestions: [
        "How do I reset my forgotten password?",
        "What payment methods are supported?",
        "What is your refund policy?",
        "How can I track my order?"
      ]
    };
  }

  // 6. Weather & Smalltalk (Out-of-domain)
  if (text.includes('weather') || text.includes('temperature') || text.includes('forecast')) {
    return {
      isIntent: true,
      intentType: 'weather',
      response: "I don't have access to real-time meteorological forecasts, but I specialize in answering questions about FAQ Genius products, accounts, billing, delivery, and technical support. Try asking about our services or order tracking!",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "What is your refund policy?",
        "How can I track my order status?"
      ]
    };
  }

  return { isIntent: false };
}
