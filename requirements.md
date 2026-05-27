# Architectural Design: Multilingual Journalism Platform

## 1. System Overview
A highly scalable, SEO-optimized journalism web application designed for an intellectual audience. The platform supports multilingual content (primarily Telugu, alongside English and Hindi), multimedia integration (Text, Audio, YouTube links), social media sharing, and tiered subscription models (Free/Premium). 

## 2. Proposed Technology Stack

### Frontend (User Interface & Experience)
* **Framework:** Next.js (React)
    * *Why:* Server-Side Rendering (SSR) is critical for journalism websites to ensure search engines can index articles effectively. 
    * *Localization:** Next.js native i18n routing to handle Telugu (primary `te`), English (`en`), and Hindi (`hi`) seamlessly.
    * *UI/UX Design:* Tailwind CSS combined with a modern component library to ensure a clean, distraction-free reading experience that emphasizes typography and readability.
* **Social Sharing:** Implementation of dynamic Open Graph (OG) tags and Twitter Cards per article for rich previews when users share content on X, Facebook, or LinkedIn.

### Backend (Admin & Core Logic)
* **Framework:** Python (Django)
    * *Why:* Django provides a robust, out-of-the-box Admin Panel, perfectly aligning with the requirement for backend content uploading. 
* **Content Processing Microservices:**
    * *Audio Generation:* Python backend integration with Google Cloud Text-to-Speech (TTS) or AWS Polly to automatically generate high-fidelity audio files from the uploaded text articles in the respective languages.
    * *Text Processing:* Utilizing Python-based NLP libraries (like NLTK) to analyze articles, automatically extract keywords for tagging, or generate concise intelligent summaries for quick reading.
* **Authentication:** NextAuth.js or Auth0
    * *Providers:* OAuth 2.0 integration configured for Google, Facebook, LinkedIn, and X.

### Database & Caching
* **Primary Database:** PostgreSQL
    * *Why:* A robust relational database is ideal for managing the complex relationships between Users, Subscriptions, Articles, and multi-language content variations.
* **Caching Layer:** Redis
    * *Why:* To cache heavily trafficked free articles and session states, significantly reducing database load and improving content delivery speeds.

### Cloud Storage & Infrastructure
* **Media Storage:** AWS S3 or Google Cloud Storage (for storing generated audio files and static assets).
* **Hosting:**
    * Frontend: Vercel or AWS Amplify.
    * Backend/DB: AWS (EC2/RDS) or Google Cloud Platform.

## 3. Data Models (High-Level)

### `User` Table
* `user_id` (UUID, Primary Key)
* `email` (String, Unique)
* `auth_provider` (Enum: Google, Facebook, LinkedIn, X, Local)
* `subscription_tier` (Enum: Free, Premium)
* `created_at` (Timestamp)

### `Article` Table
* `article_id` (UUID, Primary Key)
* `author_id` (UUID, Foreign Key)
* `is_premium` (Boolean)
* `youtube_video_url` (String, Nullable)
* `published_date` (Timestamp)

### `Article_Translation` Table (For Multilingual Support)
* `translation_id` (UUID, Primary Key)
* `article_id` (UUID, Foreign Key)
* `language_code` (Enum: 'te', 'en', 'hi')
* `title` (String)
* `content_text` (Text)
* `audio_file_url` (String, Nullable)
* `is_primary` (Boolean)

## 4. Core Workflows

### Admin Content Upload Flow
1. Admin logs into the Django backend portal.
2. Admin creates a new `Article` record.
3. Admin inputs the text content in Telugu, English, or Hindi.
4. Admin pastes the YouTube video link (if applicable).
5. On save, a Python background task triggers the TTS API to generate an audio file from the text.
6. The audio file is uploaded to the cloud storage bucket, and the URL is saved to the `Article_Translation` database record.

### User Subscription & Access Flow
1. User authenticates via Google/Facebook/LinkedIn/X.
2. System checks `subscription_tier` in the `User` table.
3. User requests to view an article.
4. If `Article.is_premium` is `True` and User is `Free`, the frontend truncates the content and displays a paywall/upgrade prompt.
5. If authorized, full text, the generated audio player, and YouTube embeds are rendered.

## 5. Implementation Task List: Manual Article Creation

This task list covers the direct-to-database manual article entry system, bypassing PDF extraction. **Verification is required after each phase.**

### **Phase 1: Backend API & Data Model (Django/DRF)**
*   [ ] **Model Refactoring**: Update `MagazineArticle` model in `magazines/models.py`.
    *   Make `page_start` and `page_end` optional (`null=True`, `blank=True`).
    *   Add `featured_image_url` (`URLField`) for manual thumbnails.
    *   Add `scheduled_at` (`DateTimeField`) for flexible release management.
*   [ ] **Validation Logic**: Update `MagazineArticleSerializer`.
    *   Enforce presence of Telugu content (title/text).
    *   Handle multilingual JSON validation for `title`, `excerpt`, and `content_text`.
*   [ ] **Media Handling**: Ensure `ArticleMedia` correctly links YouTube URLs to manually created articles.
*   [ ] **Testing**: 
    *   Unit tests for model validation and JSON structure.
    *   API tests for article creation without page ranges.

### **Phase 2: Frontend Admin Core (Next.js)**
*   [ ] **Create Article Page**: Build the UI at `/admin/articles/create`.
*   [ ] **Multilingual Form System**:
    *   Implement a tabbed interface (Telugu | English | Hindi).
    *   Integrate a **Rich Text Editor (TipTap/Quill)** for the `content_text` field.
*   [ ] **YouTube Integration**:
    *   Input field with real-time validation via `/api/validate-youtube/`.
    *   Live thumbnail preview from YouTube API.
*   [ ] **Featured Image Upload**: Add a drag-and-drop component for manual article thumbnails.
*   [ ] **Testing**:
    *   Verify form state management (multilingual tabs).
    *   E2E test for the manual creation flow (Mocking API).

### **Phase 3: Advanced UX & SEO Features**
*   [ ] **Real-time SEO Preview**:
    *   Live preview for Google Search snippet and Social Media (Open Graph) cards.
*   [ ] **Auto-Save Mechanism**:
    *   Implement `localStorage` persistence to prevent data loss on browser crash.
*   [ ] **Publication Workflow**:
    *   Add "Save as Draft", "Schedule", and "Publish Now" actions.
    *   Success/Error notifications (Toasts).
*   [ ] **Testing**:
    *   Verify draft/publish status transitions.
    *   Validate SEO preview data matches saved metadata.

### **Phase 4: Final Validation**
*   [ ] **Cross-App Integration**: Ensure manually created articles appear correctly in the main Magazine listing and Reader.
*   [ ] **Access Control Check**: Verify Paywall/Subscription logic works correctly for manual articles marked as `is_premium`.
*   [ ] **Regression Testing**: Ensure manual article changes do not break existing PDF-based magazines.
