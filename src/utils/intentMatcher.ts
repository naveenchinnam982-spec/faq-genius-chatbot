export interface IntentMatchResult {
  isIntent: boolean;
  intentType?: 'greeting' | 'introduction' | 'how_are_you' | 'gratitude' | 'farewell' | 'acknowledgment' | 'identity' | 'help';
  response?: string;
  suggestedQuestions?: string[];
}

/**
 * Conversational intent patterns and natural responses.
 * Detects greetings, introductions ("My name is Naveen"), "How are you",
 * gratitude ("Thank you"), farewells, acknowledgments, and identity queries.
 */
export function matchIntent(rawText: string): IntentMatchResult {
  const trimmed = rawText.trim();
  const cleaned = trimmed.toLowerCase().replace(/[?!.,'’]/g, '').trim();

  // 1. Introductions (e.g., "My name is Naveen", "I am Naveen", "Call me Naveen", "I am a student")
  // Check for person name introduction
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
      // If it's not a common role or filler word
      const nonNames = ['student', 'developer', 'designer', 'engineer', 'teacher', 'tester', 'user', 'here', 'back', 'fine', 'ok', 'good', 'happy', 'sad', 'sorry', 'curious'];
      if (!nonNames.includes(lowerCandidate)) {
        const capitalized = candidateName.charAt(0).toUpperCase() + candidateName.slice(1).toLowerCase();
        return {
          isIntent: true,
          intentType: 'introduction',
          response: `Nice to meet you, ${capitalized}! I'm FAQ Genius. I can help you find answers to frequently asked questions. What would you like to know?`,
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

  // Student / Role introduction
  if (/\b(?:i am|im|i'm)\s+(?:a\s+)?student\b/i.test(cleaned)) {
    return {
      isIntent: true,
      intentType: 'introduction',
      response: "Nice to meet you! FAQ Genius is designed to help students, developers, and teams quickly find answers. What would you like to know about our services?",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "Do you provide a free trial for premium features?",
        "How do I create a new account?"
      ]
    };
  }

  // 2. Greetings (e.g., "Hello", "Hi", "Hey", "Good morning", "Good evening")
  const greetingWords = ['hi', 'hello', 'hey', 'greetings', 'howdy', 'yo', 'sup'];
  const isDirectGreeting =
    greetingWords.includes(cleaned) ||
    cleaned === 'hi there' ||
    cleaned === 'hello there' ||
    cleaned === 'good morning' ||
    cleaned === 'good afternoon' ||
    cleaned === 'good evening' ||
    cleaned === 'good day';

  if (isDirectGreeting || (/^(hello|hi|hey)\b/i.test(cleaned) && cleaned.split(' ').length <= 2)) {
    return {
      isIntent: true,
      intentType: 'greeting',
      response: "Hello! Welcome to FAQ Genius. How can I help you today?",
      suggestedQuestions: [
        "How can I register?",
        "What payment methods are supported?",
        "How can I track my order?",
        "What is your return policy?"
      ]
    };
  }

  // 3. Conversational "How are you?"
  const howAreYouPatterns = [
    'how are you', 'how are you doing', 'hows it going', 'how are things',
    'how do you do', 'how are u', 'how r u', 'how are you today'
  ];
  if (howAreYouPatterns.includes(cleaned) || /^how are you\b/i.test(cleaned)) {
    return {
      isIntent: true,
      intentType: 'how_are_you',
      response: "I'm doing great, thank you for asking! How can I assist you with our FAQs today?",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "How do I reset my forgotten password?",
        "What is your refund policy?"
      ]
    };
  }

  // 4. Gratitude / Polite Thank You
  const thanksPatterns = [
    'thank you', 'thanks', 'thx', 'thank you so much', 'thanks a lot',
    'appreciate it', 'thank u', 'many thanks', 'thankyou'
  ];
  if (thanksPatterns.includes(cleaned) || cleaned.startsWith('thank you') || cleaned.startsWith('thanks')) {
    return {
      isIntent: true,
      intentType: 'gratitude',
      response: "You're welcome! Feel free to ask me anything about the available FAQs.",
      suggestedQuestions: [
        "What are your customer support operating hours?",
        "How do I reset my forgotten password?",
        "How do I contact human support?"
      ]
    };
  }

  // 5. Farewell / Goodbye
  const farewellPatterns = [
    'bye', 'goodbye', 'see you', 'see ya', 'have a nice day',
    'bye bye', 'cya', 'good night', 'farewell'
  ];
  if (farewellPatterns.includes(cleaned) || cleaned.startsWith('goodbye') || cleaned.startsWith('bye')) {
    return {
      isIntent: true,
      intentType: 'farewell',
      response: "Goodbye! Thank you for visiting FAQ Genius. Feel free to return anytime if you have more questions. Have a wonderful day!",
      suggestedQuestions: [
        "How can I register?",
        "What is your refund policy?"
      ]
    };
  }

  // 6. Casual Acknowledgments ("its ok", "ok", "okay", "cool", "got it")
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
      intentType: 'acknowledgment',
      response: "Glad to hear that! Please let me know whenever you have any other questions, or select a topic below to explore our FAQs.",
      suggestedQuestions: [
        "What payment methods are supported?",
        "How can I track my order status?",
        "What is your return policy?"
      ]
    };
  }

  // 7. Identity / "Who are you"
  const identityPatterns = [
    'who are you', 'what are you', 'what is your name', 'tell me about yourself',
    'who made you', 'are you a robot', 'are you human', 'are you an ai'
  ];
  if (identityPatterns.some(p => cleaned.includes(p))) {
    return {
      isIntent: true,
      intentType: 'identity',
      response: "I'm FAQ Genius, an intelligent FAQ chatbot! I use Natural Language Processing, TF-IDF vectorization, cosine similarity, and fuzzy matching to instantly understand your questions and find the most relevant answers from our knowledge base.",
      suggestedQuestions: [
        "What products and subscription tiers do you offer?",
        "How do you ensure user data privacy?",
        "What languages does FAQ Genius support?"
      ]
    };
  }

  // 8. Help / Commands
  const helpPatterns = [
    'help', 'help me', 'what can you do', 'how does this work', 'commands', 'options', 'menu', 'what can i ask'
  ];
  if (helpPatterns.includes(cleaned)) {
    return {
      isIntent: true,
      intentType: 'help',
      response: "I can answer questions across 6 core areas: General Information, Account and Registration, Products and Services, Payments and Billing, Orders and Delivery, and Technical Support. You can type any question in your own natural words!",
      suggestedQuestions: [
        "How do I reset my forgotten password?",
        "What payment methods are supported?",
        "What is your refund policy?",
        "How can I track my order?"
      ]
    };
  }

  return { isIntent: false };
}
