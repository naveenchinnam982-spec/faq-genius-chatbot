# FAQ Genius – Smart FAQ Chatbot Website

An intelligent, production-ready, client-side NLP FAQ Chatbot website built with **React**, **TypeScript**, and **Tailwind CSS**. **FAQ Genius** automatically understands and answers users' frequently asked questions in real time using Natural Language Processing (NLP) techniques—including tokenization, text normalization, TF-IDF vectorization, cosine similarity, and Fuse.js fuzzy matching—with **zero external API keys, zero subscription fees, and complete client-side data privacy**.

---

## 🌟 Table of Contents
- [Project Overview](#-project-overview)
- [Key Objectives](#-key-objectives)
- [Core Features](#-core-features)
- [Technology Stack](#-technology-stack)
- [NLP & Question Matching Workflow](#-nlp--question-matching-workflow)
- [Project Folder Structure](#-project-folder-structure)
- [Installation & Local Setup](#-installation--local-setup)
- [Production Build](#-production-build)
- [Netlify Deployment Guide](#-netlify-deployment-guide)
- [Testing & Quality Assurance](#-testing--quality-assurance)
- [Future Enhancements](#-future-enhancements)
- [License](#-license)

---

## 🚀 Project Overview

Modern web applications often rely on heavy third-party LLM APIs for basic FAQ retrieval, incurring latency, unpredictable cloud bills, and privacy concerns. **FAQ Genius** solves this by running an advanced **Natural Language Processing & Vector Space Matching Engine** directly inside the user's browser runtime.

Users can type questions casually in natural language—with typos, slang, or paraphrased phrases—and the engine matches their intent to a curated repository of 48+ verified answers across 6 core categories.

---

## 🎯 Key Objectives

1. **Structured FAQ Knowledge Base**: Organizes inquiries across General Information, Accounts, Products, Payments, Delivery, and Tech Support.
2. **6-Stage NLP Preprocessing Pipeline**: Cleans, tokenizes, removes stop-words, and stems words for true lexical normalization.
3. **Hybrid Mathematical Scoring**: Blends TF-IDF Cosine Similarity, Fuse.js fuzzy Levenshtein distance, and keyword Jaccard overlap.
4. **Conversational Intent Handling**: Recognizes greetings, bot identity questions, gratitude, help commands, and out-of-domain queries.
5. **Interactive UI/UX**: Premium modern responsive interface featuring light/dark mode, real-time typing indicators, suggestions, and feedback metrics.
6. **Zero-API, Privacy-First Architecture**: Runs 100% in the browser with sub-15ms response latency.
7. **Netlify Production Readiness**: Complete SPA configuration with Netlify form integration and redirects.

---

## ✨ Core Features

### 🤖 Intelligent Chatbot
- **Real-Time Similarity Matching**: Dynamic score computation using TF-IDF + Cosine Similarity + Fuse.js.
- **Typing Indicator**: Smooth animated typing simulation reflecting vector calculation.
- **Match Confidence Badges**: Displays match method (e.g., `TF-IDF (96%)`, `Exact Match`, `Intent Recognized`, or `Fallback`).
- **Interactive Suggestions**: Suggested related questions accompany bot replies.
- **Helpful / Not Helpful Feedback**: One-click thumbs up/down rating updating live satisfaction metrics.
- **Copy Answer**: Instant clipboard copy with animated status feedback.
- **Transcript Export**: Download the full chat conversation in `.txt` format with a single click.
- **LocalStorage Persistence**: Chat history and user feedback persist seamlessly across browser sessions.
- **Configurable Fallback**: Graceful fallback message with alternative recommendations when query similarity is below threshold.

### 🔍 Interactive FAQ Explorer
- **Category Filter Pills**: Filter across 6 distinct categories with dynamic count badges.
- **Instant Search**: Real-time keyword filtering across questions, answers, and tags.
- **Accordion Cards**: Expandable and collapsible answer cards with keyword tags.
- **Direct Chatbot Handoff**: One-click "Ask in Chatbot" button pre-populates and scrolls to the chat.

### 🎨 Visuals & Design
- **Dark & Light Mode**: Smooth theme toggling with persistent user preference storage.
- **Dynamic Live Statistics**: Real-time counter of total FAQs, categories, live questions answered, and satisfaction rating.
- **Interactive NLP Pipeline Inspector**: Type sample text in the About section to visualize each stage of tokenization and stemming.
- **Netlify-Ready Contact Form**: Validated contact form ready for production deployment with Netlify Forms.

---

## 🛠 Technology Stack

- **Frontend**: React 18, TypeScript, HTML5, CSS3
- **Styling**: Tailwind CSS, PostCSS, Autoprefixer
- **Icons**: Lucide React
- **Fuzzy Search**: Fuse.js (Bitap algorithm)
- **NLP / Math**: Custom JavaScript TF-IDF Vectorizer, Cosine Similarity, English Stop-Word Dictionary, Morphological Stemmer
- **Storage**: LocalStorage (`faqgenius_chat_messages`, `faqgenius_chat_stats`, `faqgenius_theme`)
- **Build Tool**: Vite 6
- **Hosting & Deployment**: Netlify (`netlify.toml` + `public/_redirects`)

---

## 🧠 NLP & Question Matching Workflow

```
       +---------------------------------------------+
       |             User Question Input             |
       +---------------------------------------------+
                              |
                              v
       +---------------------------------------------+
       |         Conversational Intent Check         |
       |  (Greetings, Identity, Thanks, Help, etc.)  |
       +---------------------------------------------+
                    /                  \
            (Matched)                  (Not Matched)
                /                              \
               v                                v
    +--------------------+       +-----------------------------------+
    | Return Conversational|     |   6-Step NLP Preprocessing        |
    | Intent Response    |       |   1. Lowercase normalization      |
    +--------------------+       |   2. Punctuation stripping        |
                                 |   3. Word tokenization            |
                                 |   4. Stop-word elimination        |
                                 |   5. Morphological stemming       |
                                 |   6. Keyword extraction           |
                                 +-----------------------------------+
                                                   |
                                                   v
                         +---------------------------------------------+
                         |           Dual Scoring Engine               |
                         |  - TF-IDF Cosine Similarity (Vector Space)  |
                         |  - Fuse.js Bitap Fuzzy Search (Typo Shield) |
                         |  - Keyword Jaccard Overlap Matrix           |
                         +---------------------------------------------+
                                                   |
                                                   v
                         +---------------------------------------------+
                         |      Composite Hybrid Score Formula         |
                         |   Score = 0.40(TF-IDF) + 0.35(Fuzzy)        |
                         |         + 0.25(Keyword) + Overlap Bonus     |
                         +---------------------------------------------+
                                        /              \
                          Score >= 0.32                  Score < 0.32
                                      /                      \
                                     v                        v
                    +-----------------------+     +------------------------+
                    | Return Top FAQ Answer |     | Return Polite Fallback |
                    | + Related Suggestions |     | + Category Exploration |
                    +-----------------------+     +------------------------+
```

### The 6 Preprocessing Steps
1. **Lowercase Normalization**: Converts input string to lower case so terms like `"Order"` and `"order"` are uniform.
2. **Punctuation Cleaning**: Strips noisy symbols, question marks, exclamation marks, keeping alphanumerics and hyphens.
3. **Tokenization**: Divides the query string into an array of lexical word units.
4. **Stop-Word Removal**: Strips high-frequency non-informative words (`"the"`, `"is"`, `"can"`, `"how"`, `"what"`).
5. **Morphological Normalization (Stemming)**: Reduces inflected variants (`"shipping"`, `"shipped"`, `"shipment"`) to their root token (`"ship"`).
6. **Keyword Extraction**: Weighs unique terms by frequency and length for rapid index comparison.

---

## 📁 Project Folder Structure

```
faq-genius/
├── public/
│   ├── _redirects            # Netlify SPA redirect rules
│   └── favicon.svg           # Gradient SVG chatbot icon
├── src/
│   ├── components/
│   │   ├── About.tsx         # Project explanation & interactive NLP pipeline inspector
│   │   ├── Chatbot.tsx       # Main interactive chatbot window & controls
│   │   ├── ChatMessage.tsx   # Individual message bubble, badges, feedback, copy
│   │   ├── Contact.tsx       # Netlify-compatible validated contact form
│   │   ├── FAQCard.tsx       # Collapsible accordion FAQ card
│   │   ├── FAQExplorer.tsx   # Filterable & searchable FAQ directory
│   │   ├── Features.tsx      # Core capability highlight cards
│   │   ├── Footer.tsx        # Footer with links and credits
│   │   ├── Hero.tsx          # Hero section with animated live stats & quick prompts
│   │   └── Navbar.tsx        # Responsive sticky navbar with theme toggle
│   ├── data/
│   │   └── faqs.json         # 48 structured sample FAQs across 6 categories
│   ├── hooks/
│   │   ├── useChatHistory.ts # LocalStorage-backed chat history & satisfaction metrics
│   │   └── useTheme.ts       # Dark/light theme switcher hook
│   ├── types/
│   │   └── index.ts          # TypeScript interfaces (FAQItem, ChatMessage, MatchResult)
│   ├── utils/
│   │   ├── cosineSimilarity.ts # Vector dot product calculation on L2 norms
│   │   ├── faqMatcher.ts     # Hybrid matching engine combining TF-IDF, Fuzzy, Keywords
│   │   ├── intentMatcher.ts  # Rule-based conversational intent handler
│   │   ├── preprocessText.ts # 6-stage NLP text preprocessing pipeline
│   │   └── tfidf.ts          # TF-IDF corpus vectorizer with smooth IDF
│   ├── App.tsx               # Root application layout & state orchestration
│   ├── index.css             # Tailwind directives & smooth scrolling styles
│   └── main.tsx              # Application entrypoint
├── index.html                # HTML5 template with SEO meta tags & web fonts
├── netlify.toml              # Netlify build and redirect configuration
├── package.json              # Dependencies and build scripts
├── postcss.config.js         # PostCSS configuration
├── tailwind.config.js        # Tailwind CSS theme extension
├── tsconfig.json             # TypeScript project compiler configuration
├── tsconfig.node.json        # TypeScript Node compiler configuration
└── vite.config.ts            # Vite configuration
```

---

## 💻 Installation & Local Setup

### Prerequisites
- Node.js (version 18 or higher recommended)
- npm or pnpm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/your-username/faq-genius.git
cd faq-genius
```

### 2. Install dependencies
```bash
npm install
```

### 3. Launch local development server
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 📦 Production Build

To compile a minified production build:
```bash
npm run build
```
The optimized production bundle will be generated in the `dist/` directory.

To preview the production build locally:
```bash
npm run preview
```

---

## 🌐 Netlify Deployment Guide

This project is pre-configured for instant zero-configuration deployment on **Netlify**.

### Option A: Deploy via GitHub (Continuous Deployment)
1. Initialize a git repository and commit your files:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: FAQ Genius NLP Chatbot"
   ```
2. Push your repository to GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/faq-genius.git
   git branch -M main
   git push -u origin main
   ```
3. Log in to [Netlify](https://app.netlify.com/).
4. Click **"Add new site"** > **"Import an existing project"** > **"GitHub"**.
5. Select your `faq-genius` repository.
6. Netlify will automatically detect settings from `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
7. Click **"Deploy site"**. Your site will be live within seconds!

### Option B: Deploy via Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```
When prompted for publish directory, enter `dist`.

---

## 🧪 Testing & Quality Assurance

The matching engine was benchmarked across various test scenarios:

| User Query | Engine Match | Method | Expected & Verified Outcome |
| :--- | :--- | :--- | :--- |
| `"How can I register?"` | `acc-01` | Exact / Normalized | Correctly returns Account Registration FAQ |
| `"How do I create an account?"` | `acc-01` | Semantic TF-IDF | Maps synonym phrase to Registration FAQ |
| `"What payment methods are supported?"` | `pay-01` | TF-IDF / Cosine | Accurately returns Accepted Payment Methods |
| `"How can I track my order?"` | `ord-01` | TF-IDF / Keywords | Returns Order Tracking instructions |
| `"What is the weather today?"` | None | Intent Fallback | Gracefully explains domain focus & suggests FAQs |
| `"how to resett my passwrd"` | `acc-02` | Fuse.js Fuzzy | Absorbs typos and matches Password Reset |
| `"do you accept paypal"` | `pay-01` | Keywords Overlap | Matches Payment Methods FAQ |
| `"clear cookies and cache"` | `tech-02` | TF-IDF | Returns Browser Cache Troubleshooting steps |

---

## 🔮 Future Enhancements

- [ ] **Multi-language translation models** using WebAssembly-compiled ONNX models.
- [ ] **Voice Input & Text-to-Speech** via Web Speech API.
- [ ] **Admin FAQ Editor**: Browser-based CMS for live FAQ dataset editing without touching JSON.
- [ ] **Analytics Dashboard**: Export query telemetry and unmapped question reports for content creators.

---

## 📄 License

This project is licensed under the MIT License. Feel free to use and adapt it for personal and commercial projects.
