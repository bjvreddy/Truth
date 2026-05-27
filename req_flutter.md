# System Architecture Document: Multilingual Journalism Platform

## 1. Executive Summary
This document outlines the system architecture and technology stack for a platform-agnostic, premium journalism application. The platform caters to an intellectual audience, providing high-quality text, audio, and curated video content. The system prioritizes localized experiences with Telugu as the primary language, alongside English and Hindi.

## 2. Technology Stack

### 2.1 Frontend (Mobile App & Web Platform)
* **Framework:** Flutter (Single codebase for iOS, Android, and Web).
* **State Management:** Riverpod or BLoC (ideal for handling complex state like media playback and multi-language toggles).
* **Localization:** `flutter_localizations` with `intl` package. Default locale set to `te` (Telugu).
* **Media Handling:** * `just_audio` (for background audio streaming of articles).
    * `Youtubeer_iframe` (for embedding YouTube links safely across web and mobile).
* **Social Sharing:** `share_plus` (native sharing on mobile, clipboard/Web Share API on web).

### 2.2 Backend & Admin API
* **Language & Framework:** Python with FastAPI or Django REST Framework. Python is highly efficient for text processing, seamlessly integrates with Text-to-Speech (TTS) libraries, and provides robust administration panels (like Django Admin) out of the box for content managers.
* **Authentication:** Firebase Authentication (seamlessly handles OAuth for Google, Facebook, X/Twitter, and LinkedIn, and passes secure JWTs to the Python backend).
* **Text-to-Speech (TTS) Engine:** Google Cloud Text-to-Speech API. Excellent support for regional languages, including natural-sounding Telugu and Hindi voices.

### 2.3 Database Layer
* **Primary Database:** PostgreSQL. A robust relational database ideal for managing structured data like articles, user profiles, and subscription ledgers.
* **Caching:** Redis. Crucial for caching highly requested articles to ensure rapid load times for users.
* **Object Storage:** AWS S3 or Google Cloud Storage. Used to store generated audio files and article thumbnail images.

---

## 3. Core System Modules

### 3.1 Authentication & User Management
* **OAuth Providers:** Integration via Firebase Auth for Google, Facebook, LinkedIn, and X.
* **Access Control:** Role-Based Access Control (RBAC) with three tiers:
    * `Guest`: Can browse titles and limited free content.
    * `Registered (Free)`: Can read full free articles, share content, and manage preferences.
    * `Premium`: Full access to premium text, ad-free audio narration, and exclusive video curation.

### 3.2 Content Management System (Admin Backend)
* **Content Ingestion:** Admin portal (web) to draft/upload text.
* **Multilingual Linking:** Articles can be tagged as translations of one another, allowing users to switch languages seamlessly on the front end.
* **Audio Generation Workflow:** Upon article publication, the backend triggers the TTS API, generates an MP3, uploads it to the Object Storage, and attaches the URL to the article's database record.
* **Video Integration:** Simple input field for YouTube video IDs, which the frontend renders natively.

### 3.3 Subscription & Monetization (Freemium/Premium)
* **Payment Gateway Integration:** Stripe or Razorpay (Razorpay is highly recommended for seamless UPI/Card transactions in the Indian market).
* **In-App Purchases:** Apple App Store and Google Play Billing APIs integrated via Flutter's `in_app_purchase` package for mobile users.

---

## 4. Database Schema (Simplified PostgreSQL)

### `Users` Table
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `email` | String | User email |
| `auth_provider`| String | Google, Facebook, LinkedIn, X |
| `subscription` | Enum | FREE, PREMIUM |
| `preferred_lang`| String | Default: 'te' (Telugu) |

### `Articles` Table
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `title` | String | Article Title |
| `content` | Text | Formatted Text / Markdown |
| `language` | Enum | TE, EN, HI |
| `audio_url` | String | S3 link to TTS audio |
| `youtube_id` | String | Extracted YouTube video ID |
| `is_premium` | Boolean | True if behind paywall |
| `published_at` | DateTime | Timestamp |

---

## 5. System Data Flow

1.  **Admin Upload:** Admin logs into the Web Dashboard, pastes an article in Telugu, and checks "Generate Audio".
2.  **Processing:** The Python backend saves the text to PostgreSQL, calls the TTS API, receives the audio file, uploads it to S3, and updates the database with the audio link.
3.  **User Login:** A user opens the Flutter App (Mobile or Web), authenticates via LinkedIn OAuth, and is routed to the home feed.
4.  **Content Delivery:** The app fetches the latest articles from the FastAPI backend (served quickly via Redis cache).
5.  **Interaction:** The user reads the article in Telugu, taps the "Play" button to stream the audio via `just_audio`, and taps "Share" to post the article link to their X/Twitter feed.
6.  **Paywall Engagement:** If the user clicks a Premium article, the Flutter app triggers the payment gateway UI. Upon success, the backend updates the user's `subscription` status.