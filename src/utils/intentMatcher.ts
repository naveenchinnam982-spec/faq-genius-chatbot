export interface IntentMatchResult {
  isIntent: boolean;
  intentType?: 'greeting' | 'identity' | 'gratitude' | 'farewell' | 'help' | 'weather' | 'acknowledgment' | 'affirmation';
  response?: string;
  suggestedQuestions?: string[];
}

/**
 * Conversational intent patterns and natural responses.
 * Detects greetings, affirmations ("its ok", "ok"), gratitude, farewells, help, and identity
 * so the chatbot feels natural, warm, and responsive.
 */
export function matchIntent(rawText: string): IntentMatchResult {
  const text = rawText.trim().toLowerCase().replace(/[?!.,'’]/g, '');

  // 1. Casual Acknowledgments & Affirmations ("its ok", "ok", "okay", "alright", "cool", "got it")
  const acknowledgmentPatterns = [
    'its ok', 'it is ok', 'ok', 'okay', 'okk', 'k', 'alright', 'all right',
    'cool', 'got it', 'understood', 'sure', 'fine', 'no problem', 'np',
    'sounds good', 'great', 'awesome', 'perfect', 'nice', 'good', 'i see',
    'thats fine', 'that is fine', 'no worries', 'dont worry', 'it ok'
  ];
  if (
    acknowledgmentPatterns.includes(text) ||
    /^(its ok|it is ok|ok|okay|alright|cool|got it|sounds good|fine|great)\b/i.test(text) && text.split(' ').length <= 4
  ) {
    return {
      isIntent: true,
      intentType: 'acknowledgment',
      response: "Glad to hear that! 😊 Feel free to ask whenever you need help with your account, billing, order tracking, returns, or technical support.",
      suggestedQuestions: [
        "How do I create a new account?",
        "What payment methods are supported?",
        "How can I track my order status?",
        "What is your return policy?"
      ]
    };
  }

  // 2. Simple Yes / No reactions
  if (text === 'yes' || text === 'yeah' || text === 'yep' || text === 'sure thing') {
    return {
      isIntent: true,
      intentType: 'affirmation',
      response: "Great! What question would you like me to answer for you today?",
      suggestedQuestions: [
        "What payment methods are supported?",
        "How do I reset my forgotten password?",
        "What is your refund policy?"
      ]
    };
  }
  if (text === 'no' || text === 'nope' || text === 'nah' || text === 'not really') {
    return {
      isIntent: true,
      intentType: 'affirmation',
      response: "Understood! I'll be here whenever you need quick answers. Have a great day!",
      suggestedQuestions: [
        "Explore FAQ Categories",
        "What products and subscription tiers do you offer?"
      ]
    };
  }

  // 3. Greetings
  const greetings = [
    'hi', 'hello', 'hey', 'greetings', 'good morning', 'good afternoon', 'good evening',
    'howdy', 'yo', 'sup', 'hi there', 'hello there'
  ];
  if (greetings.includes(text) || (/^(hello|hi|hey)\b/i.test(text) && text.split(' ').length <= 3)) {
    return {
      isIntent: true,
      intentType: 'greeting',
      response: "Hello! Welcome to FAQ Genius. I am your smart AI assistant. How can I help you today? Ask me any question about our services, account, billing, or deliveries.",
      suggestedQuestions: [
        "How do I create a new account?",
        "What payment methods are supported?",
        "How can I track my order status?",
        "What is your return policy?"
      ]
    };
  }

  // 4. Identity / "Who are you"
  const identityPatterns = [
    'who are you', 'what are you', 'what is your name', 'tell me about yourself',
    'who made you', 'are you a robot', 'are you human', 'are you an ai'
  ];
  if (identityPatterns.some(p => text.includes(p))) {
    return {
      isIntent: true,
      intentType: 'identity',
      response: "I'm FAQ Genius, a smart FAQ chatbot! I use Natural Language Processing, TF-IDF vectorization, cosine similarity, and fuzzy matching to instantly understand your questions and give you accurate answers.",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "How do you ensure user data privacy?",
        "What languages does FAQ Genius support?"
      ]
    };
  }

  // 5. Gratitude / Thanks
  const thanksPatterns = [
    'thanks', 'thank you', 'thx', 'thank you so much', 'appreciate it',
    'great thanks', 'many thanks', 'awesome thanks', 'that helped', 'thank u'
  ];
  if (thanksPatterns.includes(text) || text.startsWith('thank you') || text.startsWith('thanks')) {
    return {
      isIntent: true,
      intentType: 'gratitude',
      response: "You're very welcome! I'm glad I could help. Let me know if there's anything else you'd like to ask.",
      suggestedQuestions: [
        "What are your customer support operating hours?",
        "How do I reset my forgotten password?",
        "How do I contact human support?"
      ]
    };
  }

  // 6. Farewell / Goodbye
  const farewellPatterns = [
    'bye', 'goodbye', 'see you', 'see ya', 'have a nice day', 'bye bye', 'cya', 'good night'
  ];
  if (farewellPatterns.includes(text) || text.startsWith('goodbye') || text.startsWith('bye')) {
    return {
      isIntent: true,
      intentType: 'farewell',
      response: "Goodbye! Thanks for visiting FAQ Genius. Feel free to return anytime you need assistance. Have a wonderful day!",
      suggestedQuestions: [
        "How can I register?",
        "What is your refund policy?"
      ]
    };
  }

  // 7. Help / Capabilities
  const helpPatterns = [
    'help', 'help me', 'what can you do', 'how does this work', 'commands', 'options', 'menu'
  ];
  if (helpPatterns.includes(text) || text === 'what can i ask' || text === 'show help') {
    return {
      isIntent: true,
      intentType: 'help',
      response: "I can answer questions across 6 categories: General Information, Account and Registration, Products and Services, Payments and Billing, Orders and Delivery, and Technical Support. You can type naturally in plain English!",
      suggestedQuestions: [
        "How do I reset my forgotten password?",
        "What payment methods are supported?",
        "What is your refund policy?",
        "How can I track my order?"
      ]
    };
  }

  // 8. Weather & Out-of-domain queries
  if (text.includes('weather') || text.includes('temperature') || text.includes('forecast')) {
    return {
      isIntent: true,
      intentType: 'weather',
      response: "I focus specifically on answering questions about FAQ Genius products, accounts, payments, orders, and technical support. Try asking about our services or tracking an order!",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "What is your refund policy?",
        "How can I track my order status?"
      ]
    };
  }

  return { isIntent: false };
}
