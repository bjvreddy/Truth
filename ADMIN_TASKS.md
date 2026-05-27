# Admin Dashboard Pending Tasks

Based on the current state of the Admin dashboard, here are the required tasks to transition from the static UI to a fully functional interface.

## 1. Dashboard API Integration
- [x] Create a frontend API service (`frontend/src/lib/api/admin.ts`) to fetch dashboard statistics.
- [x] Replace the hardcoded `stats` array in `admin/page.tsx` with dynamic data fetched from the API.
- [x] Replace the hardcoded `recentMagazines` list with real data from the backend.

## 2. Backend Dashboard Endpoints
- [x] Create a `DashboardViewSet` or `DashboardAPIView` in Django (`backend/api/views.py`).
- [x] Implement queries to calculate:
  - [x] Total number of magazines.
  - [x] Total number of articles.
  - [x] Active subscribers count.
  - [x] Monthly revenue (or placeholder logic if Stripe is excluded).
- [x] Fetch and return the latest 5 recently added magazines.

## 3. Quick Actions & Routing Fixes
- [x] Update the `Manage Plans` Quick Action link to point to `/admin/plans` instead of `/admin/subscriptions`.
- [x] Update or implement the `/admin/articles/new` link (currently pointing to a non-existent page).
- [x] Implement the `/admin/settings` page or safely remove the link if it is not planned for this phase.

## 4. Forms and Validation
- [x] Ensure the "Add Magazine" form handles file uploads correctly and shows upload progress.
- [x] Add toast notifications (success/error states) for magazine creation and updates.
- [x] Add loading states (spinners or skeletons) for the dashboard while fetching the backend data.
