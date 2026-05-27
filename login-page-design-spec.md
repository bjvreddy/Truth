# Login Page Design Specification
## Clean Light Theme with Two-Column Layout

---

## COLOR PALETTE

| Token | Hex Code | Usage |
|-------|----------|-------|
| `--bg-primary` | #ffffff | Left column main background |
| `--bg-surface` | #f8fafc | Icon wrapper background inside inputs |
| `--accent-primary` | #111827 | Primary buttons (Solid Dark) |
| `--accent-link` | #dc2626 | Link text (Red, e.g., "Register") |
| `--text-primary` | #1e293b | Headings, button text (when outlined), input values |
| `--text-secondary` | #64748b | Subtitles, helper text |
| `--text-tertiary` | #94a3b8 | Input labels |
| `--border-light` | #e2e8f0 | Input borders, social button borders |
| `--border-dark` | #111827 | Primary button border (when outlined) |
| `--success` | #111827 | Success checkmark background (Dark slate) |

---

## TYPOGRAPHY

| Element | Font | Weight | Size | Color |
|---------|------|--------|------|-------|
| Page Title | Inter | 700 | 32px | `--text-primary` |
| Subtitle | Inter | 400 | 14px | `--text-secondary` |
| Input Label | Inter | 500 | 12px | `--text-tertiary` |
| Input Value | Inter | 500 | 16px | `--text-primary` |
| Button Text | Inter | 600 | 16px | White or `--text-primary` |
| Link Text | Inter | 600 | 14px | `--accent-link` |
| Divider Text| Inter | 500 | 12px | `--text-tertiary` |

---

## SPACING & LAYOUT

| Token | Value | Usage |
|-------|-------|-------|
| `--space-sm` | 8px | Margin between label and value |
| `--space-md` | 16px | Padding inside inputs |
| `--space-lg` | 24px | Margin between form elements |
| `--radius-md` | 8px | Inner icon wrappers |
| `--radius-lg` | 12px | Inputs and buttons |
| `--radius-hero` | 64px | Top-left & Bottom-left of Right Banner |

---

## COMPONENT SPECIFICATIONS

### 1. Two-Column Layout
- **Container**: `1440px` max-width, `1080px` height.
- **Left Column (Auth Form)**: White background (`#ffffff`), centered content with a max-width of `434px`.
- **Right Column (Hero Banner)**: Full height image background. 
  - **Border Radius**: Top-left and bottom-left are heavily rounded (approx. `64px`).

### 2. Header Section
- **Logo**: Positioned at the top.
- **Heading 1**: "Welcome Back" (`32px`, `--text-primary`, margin-bottom: `8px`).
- **Subtitle**: "Sign in to continue to your account" (`14px`, `--text-secondary`).

### 3. Custom Input Fields (Composite Block)
The inputs in this design are structured as a tall composite block (approx `76px` height) rather than a simple HTML input.
- **Container**:
  - Background: `#ffffff`
  - Border: 1px solid `--border-light` (`#e2e8f0`)
  - Border Radius: `12px`
  - Padding: `16px`
  - Display: Flex, align-items center, justify-content space-between.
- **Left Section (Icon)**:
  - Width/Height: `40px`
  - Background: `--bg-surface` (`#f8fafc`)
  - Border Radius: `8px`
  - Icon centered (color: `--text-secondary`).
- **Middle Section (Text Block)**:
  - Margin-left: `12px`
  - Display: Flex column
  - Label: e.g., "Email" (`12px`, `--text-tertiary`)
  - Value: e.g., "user@example.com" (`16px`, `--text-primary`)
- **Right Section (Status/Action)**:
  - E.g., Success checkmark (Dark circle background with white check).
  - E.g., Password visibility toggle eye icon.

### 4. Primary Buttons
**Solid Button (e.g., "Continue as Guest" / "Sign In")**:
- Background: `--accent-primary` (`#111827`)
- Text Color: `#ffffff`
- Height: `56px`
- Border Radius: `12px`
- Border: none

**Outline Button (e.g., "Continue with Email" on Home)**:
- Background: `#ffffff`
- Text Color: `--text-primary` (`#111827`)
- Height: `56px`
- Border Radius: `12px`
- Border: 1px solid `--border-dark` (`#111827`)

### 5. Links & Routing Text
- Layout: "Don't you have an account? **Register**"
- Base Text: `--text-secondary` (`#64748b`)
- Action Text ("Register"): `--accent-link` (`#dc2626`), Font-weight: `600`.

### 6. Divider ("OR")
- Line: 1px solid `--border-light` (`#e2e8f0`)
- Text: "OR" (`12px`, `--text-tertiary`, centered, with padding on sides).

### 7. Social Login Buttons
- Background: `#ffffff`
- Border: 1px solid `--border-light` (`#e2e8f0`)
- Border Radius: `12px`
- Height: `48px`
- Width: `48%` (side-by-side flex row)
- Text: `--text-primary` (`#1e293b`), `14px`, `500` weight.
- Icon: Original brand colors (Google "G", Facebook "f").

### 8. Footer (Terms & Privacy)
- Text: "By continuing, you agree to our Terms of Service and Privacy Policy..."
- Color: `--text-tertiary` (`#94a3b8`)
- Size: `12px`
- Alignment: Left
- Line Height: `1.5`

---

## CSS/TAILWIND REFERENCE
This design can be seamlessly implemented with Tailwind CSS using the following utility classes:

**Composite Input Block:**
```html
<div class="flex items-center justify-between p-4 border border-slate-200 rounded-xl bg-white h-[76px]">
  <div class="flex items-center gap-3">
    <!-- Icon Wrapper -->
    <div class="flex items-center justify-center w-10 h-10 rounded-lg bg-slate-50">
      <MailIcon class="w-5 h-5 text-slate-500" />
    </div>
    <!-- Text Block -->
    <div class="flex flex-col">
      <span class="text-xs font-medium text-slate-400">Email</span>
      <input type="email" class="text-base font-medium text-slate-800 focus:outline-none bg-transparent" placeholder="user@example.com" />
    </div>
  </div>
  <!-- Right Status -->
  <div class="flex items-center justify-center w-6 h-6 rounded-full bg-slate-900">
    <CheckIcon class="w-4 h-4 text-white" />
  </div>
</div>
```

**Solid Button:**
```html
<button class="w-full h-14 bg-slate-900 text-white font-semibold rounded-xl hover:bg-slate-800 transition">
  Continue
</button>
```

**Link Text:**
```html
<p class="text-slate-500 text-sm">
  Don't you have an account? <a href="/register" class="text-red-600 font-semibold hover:underline">Register</a>
</p>
```