# Complete Authentication Flow Implementation Tasks

Based on the full Figma prototype, the authentication flow consists of multiple screens, all sharing a two-column layout: the left column contains the active authentication form, and the right column contains a promotional "Premium Access" banner.

## 1. UI Layout & Global Structure
- [x] Create a responsive two-column layout container (`1440x1080` base reference).
- [x] Implement mobile-responsive behavior (stack or hide the right promotional column on smaller screens).
- [x] **Right Column (Global)**:
  - [x] Implement the full-height background image (`image 1`).
  - [x] Add "Premium Access" heading.
  - [x] Add quote text: *"The best way to stay informed and inspired every..."*.
  - [x] Add the 3 carousel pagination dots.

## 2. Authentication Screens (Left Column)

### Screen 1: Login Home (`8:275`)
- [x] **Headings**: `h1` "Welcome Back", subtitle "Sign in to continue to your account".
- [x] **Primary Actions**: "Continue with Email" and "Continue as Guest" buttons.
- [x] **Social Logins**: Google and Facebook buttons separated by an "OR" divider.
- [x] **Footer**: Terms of Service and Privacy Policy disclaimer.

### Screen 2: Login with Email (`5:5`)
- [x] Add Email input field.
- [x] "Continue with Email" button.
- [x] "Don't you have an account? Register" link.

### Screen 3: Login Password (`7:131`)
- [x] Add Password input field (with hidden text `********`).
- [x] "Forgot Password?" link.
- [x] "Sign in" submit button.
- [x] "Don't you have an account? Register" link.

### Screen 4: Register (`7:19`)
- [x] **Headings**: `h1` "Welcome Back", subtitle "Create an account".
- [x] **Inputs**: 
  - [x] Full name
  - [x] Email
  - [x] Password
  - [x] Confirm password
- [x] "Register" submit button.
- [x] "Already have an account? Sign in" link.
- [x] Social registration buttons (Google, Facebook).

### Screen 5: Register Successful (`9:617`)
- [x] **Success UI**: Success illustration/icon.
- [x] **Headings**: `h1` "Your account has been created successfully", subtitle "Explore trending magazines...".
- [x] **Actions**: "Start Reading" button and "Subscribe Now" button.

### Screen 6: Forgot Password (`8:360`)
- [x] **Headings**: `h1` "Forgot Password", subtitle "No worries, we'll send reset instructions".
- [x] **Input**: Email address.
- [x] "Send Email Link" button.
- [x] "Already have an account? Sign in" link.

### Screen 7: Reset Password (`8:488`)
- [x] **Headings**: `h1` "Reset Password", subtitle "It must be of 8 characters".
- [x] **Inputs**: 
  - [x] New Password
  - [x] Confirm New Password
- [x] "Set New Password" button.

## 3. Functionality & Integration
- [x] **State Management**: Implement a state machine or routing setup to handle transitions between these 7 screens smoothly.
- [x] **Form Validation**: 
  - [x] Validate email formats.
  - [x] Enforce strong password requirements (minimum 8 characters).
  - [x] Ensure "Password" and "Confirm password" fields match.
- [ ] **API Integrations**: 
  - [ ] Wire up Login endpoint.
  - [ ] Wire up Registration endpoint.
  - [ ] Wire up "Forgot Password" email trigger.
  - [ ] Wire up "Reset Password" submission.
- [ ] **OAuth Integrations**: Connect Google and Facebook sign-in logic.
- [ ] **Guest Session**: Implement logic to create a temporary guest session and redirect to the application.

## 4. Pending Tasks (Deferred)
- [ ] **NextAuth Integration**: Replace the mock social login buttons with `next-auth` providers for Google and Facebook, allowing seamless JWT generation that syncs with the Django backend.
