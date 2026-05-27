# Article Page Implementation Task List

This task list outlines the steps required to implement a dedicated, standalone Articles experience in Truth Magazine, moving beyond the current magazine-locked view.

## 1. Research & Analysis (DONE)
- [x] Review existing `MagazineArticle` model in `backend/magazines/models.py`.
- [x] Inspect existing `magazineApi` in `frontend/src/lib/api.ts`.
- [x] Define the URL structure: `/articles` for listing, `/articles/[id]` for detail.

## 2. Backend Enhancements (Django) (DONE)
- [x] **Serializers (`backend/api/serializers.py`):**
    - [x] Update `MagazineArticleSerializer` to include `magazine_id`, `magazine_title`, and `magazine_slug`.
- [x] **Views (`backend/api/views.py`):**
    - [x] Update `MagazineArticleViewSet.get_queryset` to support:
        - [x] Filtering by `is_premium`.
        - [x] Filtering by `is_featured`.
        - [x] Filtering by `category` (via `magazine__category__slug`).
        - [x] Filtering by `language` (searching within JSON fields).
        - [x] Search functionality (searching `title` and `excerpt` JSON fields).
    - [x] Ensure `MagazineArticleViewSet` uses `MagazineArticleSerializer` with magazine context.

## 3. Frontend Implementation (Next.js) (DONE)
- [x] **API Client (`frontend/src/lib/api.ts`):**
    - [x] Update `articleApi.list` to support new filtering parameters (category, premium, language, search).
- [x] **Article Listing Page (`frontend/src/app/articles/page.tsx`):**
    - [x] Create a responsive grid/list layout.
    - [x] Implement filter sidebar/bar (Categories from `categoriesApi`, Premium toggle, Language selector).
    - [x] Implement Search bar.
    - [x] Display article cards with: Title, Excerpt, Magazine name, Read time, Premium badge.
- [x] **Individual Article Page (`frontend/src/app/articles/[id]/page.tsx`):**
    - [x] Design reading layout (Typography-focused).
    - [x] Integrate YouTube and Audio components.
    - [x] Add "Read in Magazine" link (pointing to `/magazines/[slug]`).
    - [x] Implement paywall/access check using `has_access` from API response.
- [x] **Navigation:**
    - [x] Add "Articles" link to the main header in `frontend/src/app/page.tsx` (and other relevant layouts).

## 4. Admin Management Improvements (DONE)
- [x] **Admin Articles List (`frontend/src/app/admin/articles/page.tsx`):**
    - [x] Implement a full table listing all articles.
    - [x] Add columns for Magazine, Premium, Featured.
    - [x] Add "Edit" link to `/admin/articles/[id]`.

## 5. SEO & Social Sharing
- [ ] Implement dynamic Meta tags in `/articles/[id]/page.tsx`.

## 6. Testing & Validation
- [ ] Verify search and filters on `/articles`.
- [ ] Test article access for Free vs Premium users.
- [ ] Validate responsive layout on mobile.
