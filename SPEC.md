# SPEC.md - Magazine PDF Application: Complete System Specification

**Version**: 1.0
**Date**: 2026-04-10
**Platform**: Web (Next.js + Django)
**Database**: PostgreSQL + Redis
**Storage**: AWS S3 / Google Cloud Storage
**Payment**: Stripe

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Overview](#2-system-overview)
3. [SEO Strategy](#3-seo-strategy)
4. [Magazine Management](#4-magazine-management)
5. [Media Integration](#5-media-integration)
6. [Subscription Plans](#6-subscription-plans)
7. [Frontend UX Specifications](#7-frontend-ux-specifications)
8. [Backend Admin UX Specifications](#8-backend-admin-ux-specifications)
9. [API Endpoints](#9-api-endpoints)
10. [Database Schema](#10-database-schema-postgresql)
11. [Technical Considerations](#11-technical-considerations)
12. [Implementation Phases](#12-implementation-phases)

---

## 1. Executive Summary

### 1.1 Purpose

This document defines the complete system specification for a **Magazine PDF Application** — a web platform that enables administrators to upload magazine editions in PDF format, associate multimedia content (YouTube videos, audio files) with individual articles within each magazine, and manage subscription plans for monetization.

### 1.2 Core Features

| Feature | Description |
|---------|-------------|
| **PDF Magazine Upload** | Admin uploads PDF magazines with automatic cover extraction |
| **Article Extraction** | OCR/NLP pipeline extracts articles from digital-ready PDFs |
| **Per-Article Media** | Attach YouTube videos and audio files to specific articles |
| **Subscription Plans** | Admin CRUD for named plans with Stripe payment integration |
| **Access Control** | Plan-based content gating with preview pages |
| **Multilingual Support** | Telugu (primary), English, Hindi |
| **SEO Optimized** | Structured data, Open Graph, hreflang, Core Web Vitals |

### 1.3 Target Audience

- **Readers**: Intellectual audience seeking multilingual journalism content
- **Administrators**: Content managers who upload magazines and manage subscriptions
- **Monetization**: Freemium model with subscription-based access

### 1.4 Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js (React) + Tailwind CSS |
| Backend | Django + Django REST Framework |
| Database | PostgreSQL |
| Caching | Redis |
| Storage | AWS S3 / Google Cloud Storage |
| Payment | Stripe |
| PDF Processing | PyMuPDF, pdf2image |
| NLP Processing | spaCy / NLTK |
| PDF Viewer | PDF.js |
| Authentication | NextAuth.js / Django AllAuth |

---

## 2. System Overview

### 2.1 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USERS                                          │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐              │
│  │  Guest   │    │  Free    │    │ Premium  │    │  Admin   │              │
│  │  User    │    │  User    │    │  User    │    │  User    │              │
│  └────┬─────┘    └────┬─────┘    └────┬─────┘    └────┬─────┘              │
└───────┼───────────────┼───────────────┼───────────────┼────────────────────┘
        │               │               │               │
        ▼               ▼               ▼               ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         NEXT.JS FRONTEND                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Homepage    │  │  Magazine    │  │   Article    │  │    Admin     │     │
│  │  & Listing   │  │   Reader     │  │   Dashboard  │  │   Portal     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘     │
│                              │                        │                     │
│                              └────────────┬───────────┘                     │
└──────────────────────────────────────────┼──────────────────────────────────┘
                                           │ API Requests
┌──────────────────────────────────────────┼──────────────────────────────────┐
│                         DJANGO BACKEND  │                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌───┴────────┐  ┌──────────────┐        │
│  │   Magazine   │  │    Media     │  │  Stripe    │  │  Subscription│        │
│  │   Service    │  │   Service    │  │  Webhook   │  │   Service   │        │
│  └──────────────┘  └──────────────┘  └───────────┘  └──────────────┘        │
│                              │                                                │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                        │
│  │   PDF        │  │   OCR/NLP    │  │    Auth      │                        │
│  │   Processor  │  │   Pipeline   │  │   Service    │                        │
│  └──────────────┘  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────────────────────┘
                                           │
        ┌─────────────────────────────────┼─────────────────────────────────┐
        │                                 │                                 │
        ▼                                 ▼                                 ▼
┌───────────────┐               ┌───────────────┐               ┌───────────────┐
│  PostgreSQL   │               │     Redis     │               │   AWS S3      │
│  Database     │               │    Cache      │               │   Storage     │
└───────────────┘               └───────────────┘               └───────────────┘
```

### 2.2 Data Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ADMIN CONTENT FLOW                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  1. Admin uploads PDF → Django processes → Cover extracted (PyMuPDF)         │
│  2. OCR/NLP pipeline → Articles extracted with page ranges                   │
│  3. Admin reviews/edits articles → Assigns YouTube/Audio media               │
│  4. Admin publishes magazine → Content goes live                             │
│  5. Redis caches magazine metadata → CDN distributes globally                 │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                        USER READING FLOW                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│  1. User browses magazine list (cached) → Selects magazine                   │
│  2. Magazine detail page loads → Article list with access control           │
│  3. User selects article → PDF.js reader renders pages                       │
│  4. Media panel shows YouTube/Audio → User interacts                         │
│  5. Paywall triggers if premium → Stripe checkout if upgrade                │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.3 Multilingual Support

| Language | Code | Primary Use |
|----------|------|-------------|
| Telugu | `te` | Primary content language |
| English | `en` | Secondary language |
| Hindi | `hi` | Tertiary language |

All content fields (titles, descriptions, excerpts) are stored as JSON objects with language keys.

---

## 3. SEO Strategy

### 3.1 Meta Tags & Structured Data

#### Page-Specific Meta Tags

| Page | Title Template | Description Template |
|------|---------------|---------------------|
| Homepage | `{Site Name} - Premium Multilingual Magazine` | `{Tagline} - Read in Telugu, English, Hindi` |
| Magazine Listing | `{Category} Magazines - {Site Name}` | `Browse {count} {category} magazines. Download or read online.` |
| Magazine Detail | `{Magazine Title} - Vol. {N}, Issue {M} | {Site Name}` | `{Excerpt or description} - Published {date}` |
| Article | `{Article Title} (Pages {start}-{end}) | {Site Name}` | `{Excerpt} - Author: {name}` |
| Plans | `Subscription Plans | {Site Name}` | `Choose the plan that fits you. Starting at {price}/month` |

#### Required Meta Tags (All Pages)

```html
<!-- Primary Meta Tags -->
<title>{Page Title}</title>
<meta name="description" content="{Page Description}" />
<meta name="keywords" content="{comma-separated keywords}" />
<meta name="author" content="{Site Name}" />
<meta name="robots" content="index, follow" />
<meta name="language" content="Telugu" />
<meta name="generator" content="{Site Name}" />

<!-- Viewport & Mobile -->
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="theme-color" content="#1a1a2e" />

<!-- Canonical URL -->
<link rel="canonical" href="https://{domain}{path}" />

<!-- Alternate Languages (hreflang) -->
<link rel="alternate" hreflang="te" href="https://{domain}/{te}/path/" />
<link rel="alternate" hreflang="en" href="https://{domain}/{en}/path/" />
<link rel="alternate" hreflang="hi" href="https://{domain}/{hi}/path/" />
<link rel="alternate" hreflang="x-default" href="https://{domain}/path/" />
```

#### JSON-LD Structured Data

**Website Schema** (Homepage)
```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "{Site Name}",
  "url": "https://{domain}",
  "description": "{Site description}",
  "publisher": {
    "@type": "Organization",
    "name": "{Organization Name}",
    "logo": {
      "@type": "ImageObject",
      "url": "https://{domain}/logo.png"
    }
  },
  "inLanguage": ["te", "en", "hi"],
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://{domain}/search?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}
```

**MagazineIssue Schema** (Magazine Detail Page)
```json
{
  "@context": "https://schema.org",
  "@type": "PublicationIssue",
  "name": "{Magazine Title}",
  "issueNumber": "{Edition Number}",
  "datePublished": "{Edition Date}",
  "image": "{Cover Image URL}",
  "publisher": {
    "@type": "Organization",
    "name": "{Organization Name}"
  },
  "hasPart": [
    {
      "@type": "Article",
      "name": "{Article Title}",
      "author": { "@type": "Person", "name": "{Author}" },
      "pageStart": "{Page Start}",
      "pageEnd": "{Page End}"
    }
  ]
}
```

**Article Schema** (Article Page)
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "{Article Title}",
  "author": {
    "@type": "Person",
    "name": "{Author Name}"
  },
  "datePublished": "{Published Date}",
  "image": "{Article Thumbnail}",
  "publisher": {
    "@type": "Organization",
    "name": "{Organization Name}"
  },
  "isPartOf": {
    "@type": "PublicationIssue",
    "name": "{Magazine Title}",
    "issueNumber": "{Edition Number}"
  },
  "pagination": "{Page Start}-{Page End}"
}
```

**BreadcrumbList Schema** (All Pages)
```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://{domain}"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "{Parent Category}",
      "item": "https://{domain}/{category}"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "{Current Page Title}",
      "item": "https://{domain}/{full-path}"
    }
  ]
}
```

### 3.2 Open Graph & Twitter Cards

#### Open Graph Tags (All Pages)

```html
<!-- Primary -->
<meta property="og:type" content="{website|article|magazine_issue}" />
<meta property="og:title" content="{Page Title}" />
<meta property="og:description" content="{Page Description}" />
<meta property="og:image" content="{OG Image URL}" />
<meta property="og:url" content="{Canonical URL}" />
<meta property="og:site_name" content="{Site Name}" />

<!-- Article-specific -->
<meta property="article:published_time" content="{ISO Date}" />
<meta property="article:modified_time" content="{ISO Date}" />
<meta property="article:author" content="{Author Name}" />
<meta property="article:section" content="{Category}" />
<meta property="article:tag" content="{Tag1}" />
<meta property="article:tag" content="{Tag2}" />

<!-- Locale -->
<meta property="og:locale" content="te_IN" />
<meta property="og:locale:alternate" content="en_US" />
<meta property="og:locale:alternate" content="hi_IN" />
```

#### Twitter Card Tags

```html
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:site" content="@{Twitter Handle}" />
<meta name="twitter:creator" content="@{Author Twitter}" />
<meta name="twitter:title" content="{Page Title}" />
<meta name="twitter:description" content="{Page Description}" />
<meta name="twitter:image" content="{OG Image URL}" />
<meta name="twitter:image:alt" content="{Image Alt Text}" />
```

#### OG Image Specifications

| Page Type | Dimensions | Format | Max Size |
|-----------|-----------|--------|----------|
| Homepage | 1200x630px | JPEG/PNG/WebP | 500KB |
| Magazine Cover | 1200x1600px | JPEG/PNG/WebP | 300KB |
| Article Thumbnail | 1200x630px | JPEG/PNG/WebP | 200KB |
| Plan Card | 1200x630px | JPEG/PNG/WebP | 200KB |

### 3.3 Sitemap & robots.txt

#### robots.txt

```
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /checkout/
Disallow: /account/payment-*
Disallow: /preview/

# Crawl-delay for polite crawling
Crawl-delay: 1

# Sitemap location
Sitemap: https://{domain}/sitemap.xml
```

#### Dynamic Sitemap Structure

```
/sitemap.xml                          → Main sitemap
/sitemap-magazines.xml               → Magazine listing
/sitemap-articles-{lang}.xml         → Articles by language
/sitemap-plans.xml                   → Subscription plans
/sitemap-static.xml                  → Static pages
```

#### Sitemap Entry Format

```xml
<url>
  <loc>https://{domain}/magazines/{slug}</loc>
  <lastmod>2026-04-10T12:00:00Z</lastmod>
  <changefreq>weekly</changefreq>
  <priority>0.8</priority>
  <xhtml:link rel="alternate" hreflang="te" href="https://{domain}/te/magazines/{slug}"/>
  <xhtml:link rel="alternate" hreflang="en" href="https://{domain}/en/magazines/{slug}"/>
  <xhtml:link rel="alternate" hreflang="hi" href="https://{domain}/hi/magazines/{slug}"/>
</url>
```

### 3.4 Canonical URLs & hreflang

#### URL Structure

| Page Type | URL Pattern |
|-----------|-------------|
| Homepage | `/{lang}/` |
| Magazine Listing | `/{lang}/magazines/` |
| Magazine Detail | `/{lang}/magazines/{slug}/` |
| Article Reader | `/{lang}/magazines/{slug}/articles/{id}/` |
| Subscription Plans | `/{lang}/plans/` |
| User Dashboard | `/{lang}/account/` |

#### hreflang Implementation

```html
<!-- For magazine page with multiple language versions -->
<link rel="alternate" hreflang="te" href="https://{domain}/te/magazines/vartalaap-april-2026/" />
<link rel="alternate" hreflang="en" href="https://{domain}/en/magazines/vartalaap-april-2026/" />
<link rel="alternate" hreflang="hi" href="https://{domain}/hi/magazines/vartalaap-april-2026/" />
<link rel="alternate" hreflang="x-default" href="https://{domain}/magazines/vartalaap-april-2026/" />
```

### 3.5 Performance & Core Web Vitals

#### Core Web Vitals Targets

| Metric | Target | Strategy |
|--------|--------|----------|
| **LCP** (Largest Contentful Paint) | < 2.5s | Preload cover images, CDN, optimized images |
| **FID** (First Input Delay) | < 100ms | Code splitting, lazy loading, optimized JS |
| **CLS** (Cumulative Layout Shift) | < 0.1 | Fixed image dimensions, font-display: swap |
| **TTFB** (Time to First Byte) | < 600ms | Redis cache, CDN edge, database indexing |
| **INP** (Interaction to Next Paint) | < 200ms | Debounced handlers, web workers |

#### Performance Optimization Checklist

```
Images:
  [ ] Serve next-gen formats (WebP, AVIF)
  [ ] Implement responsive images (srcset)
  [ ] Lazy load below-fold images
  [ ] Preload hero/cover images
  [ ] Use image CDN with resizing

Fonts:
  [ ] self-hosted fonts (no Google Fonts)
  [ ] font-display: swap
  [ ] preload critical fonts
  [ ] subset fonts to used characters

JavaScript:
  [ ] Code splitting per route
  [ ] Lazy load PDF.js
  [ ] Defer non-critical scripts
  [ ] Remove unused dependencies

CSS:
  [ ] Critical CSS inlined
  [ ] Purge unused styles
  [ ] Minify and compress

Caching:
  [ ] Service worker for offline
  [ ] Browser cache headers
  [ ] CDN edge caching
  [ ] Redis application cache
```

---

## 4. Magazine Management

### 4.1 Magazine Entity & Data Model

#### Core Attributes

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `title` | JSON | Multilingual title: `{te: "", en: "", hi: ""}` |
| `subtitle` | JSON | Multilingual subtitle |
| `slug` | String | URL-friendly identifier (unique) |
| `edition_number` | Integer | Sequential edition number |
| `edition_date` | Date | Publication date |
| `cover_image_url` | String | Cover image URL (S3) |
| `cover_image_thumbnail_url` | String | Thumbnail URL |
| `pdf_url` | String | Original PDF URL (S3) |
| `pdf_page_count` | Integer | Total pages in PDF |
| `pdf_file_size_bytes` | BigInt | File size for display |
| `category` | String | Magazine category |
| `tags` | JSON Array | Array of tag strings |
| `is_premium` | Boolean | Requires subscription |
| `status` | Enum | `draft`, `published`, `archived` |
| `published_at` | DateTime | Publication timestamp |
| `seo_metadata` | JSON | SEO title, description, keywords |
| `created_by_id` | UUID | Admin user FK |
| `created_at` | DateTime | Creation timestamp |
| `updated_at` | DateTime | Last update timestamp |

#### Magazine Status Flow

```
┌─────────┐     ┌───────────┐     ┌───────────┐     ┌──────────┐
│  Draft  │ ──▶ │  Review   │ ──▶ │ Published │ ──▶ │ Archived │
└─────────┘     └───────────┘     └───────────┘     └──────────┘
     │                │                 │                  │
     └────────────────┴─────────────────┴──────────────────┘
                    (Can revert to draft)
```

### 4.2 PDF Upload & Processing Flow

#### Upload Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        PDF UPLOAD PROCESS                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  [Admin Action]                                                              │
│       │                                                                      │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 1. DRAG & DROP / FILE SELECT                                         │    │
│  │    - Accepted: .pdf only                                             │    │
│  │    - Max size: 100 MB                                                │    │
│  │    - Progress bar during upload                                      │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 2. FILE VALIDATION                                                   │    │
│  │    - Check PDF header (magic bytes)                                  │    │
│  │    - Verify not corrupted                                            │    │
│  │    - Extract page count                                              │    │
│  │    - Generate SHA256 hash for duplicate detection                    │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 3. S3 UPLOAD                                                         │    │
│  │    - Path: /magazines/{year}/{id}/original.pdf                       │    │
│  │    - Content-Type: application/pdf                                   │    │
│  │    - ACL: private (signed URLs for access)                            │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 4. COVER EXTRACTION (PyMuPDF + pdf2image)                            │    │
│  │    - Render page 1 at 1200x1600 (300 DPI)                          │    │
│  │    - Save as /magazines/{year}/{id}/cover.jpg                      │    │
│  │    - Generate thumbnail 300x400 (72 DPI)                            │    │
│  │    - Optional: OCR first page for auto-title                         │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 5. OCR/NLP ARTICLE EXTRACTION                                       │    │
│  │    - Extract text from all pages                                     │    │
│  │    - Detect article boundaries (headings, page breaks)                │    │
│  │    - Generate article suggestions with page ranges                   │    │
│  │    - Queue for admin review                                          │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 6. ADMIN REVIEW                                                      │    │
│  │    - Review extracted articles                                        │    │
│  │    - Edit titles, authors, page ranges                               │    │
│  │    - Assign media (YouTube/Audio)                                     │    │
│  │    - Publish or save as draft                                         │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### PDF Processing Service (Python)

```python
# Django service: services/pdf_processor.py

import fitz  # PyMuPDF
from PIL import Image
import io
import hashlib

class PDFProcessor:
    """Handles PDF upload, validation, cover extraction, and article extraction."""

    MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB
    ALLOWED_MIME_TYPES = ['application/pdf']
    COVER_DIMENSIONS = (1200, 1600)
    THUMBNAIL_DIMENSIONS = (300, 400)

    def validate_file(self, file_obj) -> dict:
        """Validate uploaded PDF file."""
        errors = []

        # Check file size
        if file_obj.size > self.MAX_FILE_SIZE:
            errors.append(f"File exceeds {self.MAX_FILE_SIZE // (1024*1024)}MB limit")

        # Check magic bytes
        header = file_obj.read(8)
        file_obj.seek(0)
        if not header.startswith(b'%PDF'):
            errors.append("Invalid PDF file format")

        # Generate hash for duplicate detection
        file_obj.seek(0)
        hash_md5 = hashlib.md5()
        for chunk in file_obj.chunks():
            hash_md5.update(chunk)
        file_hash = hash_md5.hexdigest()
        file_obj.seek(0)

        return {
            'is_valid': len(errors) == 0,
            'errors': errors,
            'hash': file_hash
        }

    def extract_cover(self, pdf_path: str, magazine_id: str) -> dict:
        """Extract cover image from first page."""
        doc = fitz.open(pdf_path)
        page = doc[0]

        # High-res cover
        zoom = 300 / 72  # 300 DPI
        mat = fitz.Matrix(zoom, zoom)
        pix = page.get_pixmap(matrix=mat)
        cover_data = pix.tobytes("jpg", jpeg_quality=85)

        # Thumbnail
        thumb_zoom = 72 / 72
        thumb_mat = fitz.Matrix(thumb_zoom, thumb_zoom)
        thumb_pix = page.get_pixmap(matrix=thumb_mat)
        thumb_data = thumb_pix.tobytes("jpg", jpeg_quality=75)

        doc.close()

        return {
            'cover_data': cover_data,
            'cover_size': len(cover_data),
            'thumbnail_data': thumb_data,
            'thumbnail_size': len(thumb_data),
            'page_count': len(fitz.open(pdf_path))
        }

    def extract_articles(self, pdf_path: str, page_count: int) -> list:
        """Extract article boundaries using NLP."""
        doc = fitz.open(pdf_path)
        articles = []

        for page_num in range(page_count):
            page = doc[page_num]
            text = page.get_text()

            # Article boundary detection logic
            # - Detect headlines (all caps, bold, larger font)
            # - Detect page break patterns
            # - Use NLP to identify article titles

            # This returns suggestions for admin review
            articles.append({
                'page_start': page_num + 1,
                'page_end': page_num + 1,  # Will be merged later
                'text_preview': text[:500],
                'suggested_title': self._extract_title(text)
            })

        doc.close()
        return articles

    def _extract_title(self, text: str) -> str:
        """Extract first line as potential title using NLP."""
        lines = text.strip().split('\n')
        first_line = lines[0] if lines else ''
        # Additional NLP processing for title extraction
        return first_line[:200]
```

### 4.3 Article Extraction (OCR/NLP Pipeline)

#### NLP Processing Pipeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ARTICLE EXTRACTION PIPELINE                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  INPUT: PDF Document                                                        │
│       │                                                                      │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ STAGE 1: TEXT EXTRACTION                                            │    │
│  │ - PyMuPDF text extraction (digital PDFs)                           │    │
│  │ - Preserve font metadata (headings, bold, italic)                   │    │
│  │ - Extract page coordinates for layout analysis                      │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ STAGE 2: LAYOUT ANALYSIS                                            │    │
│  │ - Identify text blocks and their positions                          │    │
│  │ - Detect columns (single, double)                                    │    │
│  │ - Find headings, paragraphs, images                                  │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ STAGE 3: ARTICLE BOUNDARY DETECTION                                 │    │
│  │ - Detect article headings (regex + ML)                              │    │
│  │ - Detect page break patterns                                         │    │
│  │ - Merge continuous articles across pages                             │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ STAGE 4: TITLE & METADATA EXTRACTION                                │    │
│  │ - NLP to identify article titles                                     │    │
│  │ - Extract author names (pattern matching)                            │    │
│  │ - Calculate read time                                                │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  OUTPUT: Article Suggestions for Admin Review                               │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Article Entity (MagazineArticle)

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `magazine_id` | UUID | Foreign key to Magazine |
| `article_number` | Integer | Logical order within magazine |
| `page_start` | Integer | Starting PDF page (1-indexed) |
| `page_end` | Integer | Ending PDF page |
| `title` | JSON | Multilingual title |
| `author` | String | Author name |
| `excerpt` | JSON | Short description for listings |
| `content_text` | JSON | Full text content (for SEO/search) |
| `read_time_minutes` | Integer | Estimated reading time |
| `is_featured` | Boolean | Show as featured article |
| `sort_order` | Integer | Manual sort order |
| `seo_metadata` | JSON | SEO overrides |
| `created_at` | DateTime | Creation timestamp |
| `updated_at` | DateTime | Last update timestamp |

---

## 5. Media Integration

### 5.1 ArticleMedia Entity

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `article_id` | UUID | Foreign key to MagazineArticle |
| `article_type` | String | Always 'magazine' for this app |
| `media_type` | Enum | `youtube`, `audio`, `image_gallery` |
| `title` | JSON | Multilingual media title |
| `description` | JSON | Multilingual description |
| `youtube_video_id` | String | YouTube video ID (11 chars) |
| `youtube_start_time` | Integer | Start timestamp in seconds |
| `youtube_end_time` | Integer | End timestamp in seconds |
| `audio_file_url` | String | Audio file URL (S3) |
| `audio_duration_seconds` | Integer | Duration for display |
| `audio_transcript_url` | String | VTT transcript URL |
| `audio_generated` | Boolean | True if TTS-generated |
| `image_urls` | JSON Array | Array of image URLs |
| `display_position` | Enum | `top`, `inline`, `bottom`, `sidebar` |
| `sort_order` | Integer | Order among multiple media |
| `is_active` | Boolean | Show/hide media |
| `created_at` | DateTime | Creation timestamp |
| `updated_at` | DateTime | Last update timestamp |

### 5.2 YouTube Video Attachment

#### Admin Workflow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    YOUTUBE VIDEO ATTACHMENT FLOW                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Admin in Article Editor → Media Tab → "Add Media" → "YouTube Video"        │
│       │                                                                      │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ INPUT FORM                                                           │    │
│  │ ┌─────────────────────────────────────────────────────────────────┐ │    │
│  │ │ YouTube URL or Video ID: [________________________] [Validate]   │ │    │
│  │ │                                                                  │ │    │
│  │ │ Title (optional):     [________________________]                │ │    │
│  │ │ Description (optional):[________________________]              │ │    │
│  │ │                                                                  │ │    │
│  │ │ Position:  ○ Top (above article)                                │ │    │
│  │ │           ○ Inline (floating panel)                             │ │    │
│  │ │           ○ Bottom (below article)                              │ │    │
│  │ │           ● Sidebar (collapsible)                               │ │    │
│  │ │                                                                  │ │    │
│  │ │ Clip Start (sec): [____]  Clip End (sec): [____]                │ │    │
│  │ └─────────────────────────────────────────────────────────────────┘ │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ VALIDATION                                                          │    │
│  │ - YouTube oEmbed API validates video exists                        │    │
│  │ - Check video is embeddable (not age-restricted/live)              │    │
│  │ - Fetch video thumbnail for preview                                 │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ SAVE                                                                │    │
│  │ - Store in ArticleMedia table                                      │    │
│  │ - Return success with video preview                                 │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 5.3 Audio File Attachment

#### Audio Upload Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       AUDIO ATTACHMENT FLOW                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Admin in Article Editor → Media Tab → "Add Media" → "Audio"                 │
│       │                                                                      │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ AUDIO SOURCE OPTIONS                                                  │    │
│  │                                                                       │    │
│  │ ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────────┐ │    │
│  │ │   UPLOAD FILE   │  │  GENERATE TTS   │  │    LINK EXTERNAL URL    │ │    │
│  │ └────────┬────────┘  └────────┬────────┘  └───────────┬───────────┘ │    │
│  └──────────┼────────────────────┼───────────────────────┼──────────────┘    │
│             │                    │                       │                  │
│             ▼                    ▼                       ▼                  │
│  ┌──────────────────┐  ┌──────────────────┐  ┌────────────────────────────┐  │
│  │ - MP3/WAV/M4A    │  │ - Uses TTS API  │  │ - Enter external URL      │  │
│  │ - Max 50MB       │  │ - Select voice  │  │ - Validate URL accessible │  │
│  │ - Transcode to   │  │ - Preview audio │  │ - Fetch duration          │  │
│  │   standard MP3   │  │ - Generate      │  │                            │  │
│  └────────┬─────────┘  └────────┬─────────┘  └─────────────┬────────────┘  │
│           │                     │                            │               │
│           └──────────┬──────────┴────────────────────────────┘               │
│                      ▼                                                        │
│          ┌──────────────────────────────────────────────┐                   │
│          │ PROCESSING                                    │                   │
│          │ - Upload to S3: /audio/{mid}/{article_id}/   │                   │
│          │ - Generate transcript (if TTS)                │                   │
│          │ - Calculate duration                          │                   │
│          │ - Create WebVTT captions                      │                   │
│          └─────────────────────┬────────────────────────┘                   │
│                                ▼                                             │
│                    ┌─────────────────────────┐                              │
│                    │ SAVE TO DATABASE        │                              │
│                    │ - Store ArticleMedia    │                              │
│                    │ - Update article record │                              │
│                    └─────────────────────────┘                              │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Supported Audio Formats

| Format | Codec | Bitrate | Use Case |
|--------|-------|---------|----------|
| MP3 | MPEG Audio Layer III | 128 kbps | Standard playback |
| AAC | MPEG-4 AAC | 96 kbps | Mobile optimization |
| OGG | Vorbis | 128 kbps | Browser fallback |
| WAV | Linear PCM | 1411 kbps | High-quality source |

### 5.4 Display Positioning

#### Position Options & Behavior

| Position | Desktop Behavior | Mobile Behavior | CSS Implementation |
|----------|-----------------|-----------------|---------------------|
| `top` | Full-width above article | Full-width | Stacked layout |
| `inline` | Floating panel left/right | Collapsed to bottom | Float or flex |
| `bottom` | Full-width below article | Full-width | Stacked layout |
| `sidebar` | Collapsible right panel | Full-width bottom sheet | Position: fixed |

#### Media Display Rules

```
Business Rules:
  - Maximum 5 media items per article
  - Maximum 1 YouTube video per article
  - Multiple audio files allowed (first is primary/auto-play)
  - Image galleries allowed (up to 10 images)

Conflict Resolution:
  - YouTube + Audio both at "top": Audio auto-plays, YouTube below
  - Multiple audio at same position: First by sort_order is primary
  - Audio + YouTube at "inline": Side-by-side on desktop, stacked on mobile
```

---

## 6. Subscription Plans

### 6.1 Plan Overview

The system supports **3 subscription plans** for monetization:

| Plan | Monthly Price | Annual Price | Lifetime Price | Article Access |
|------|---------------|--------------|----------------|----------------|
| **Basic** | Admin-configurable | — | — | Configurable limit (default: 2/month) |
| **Premium** | $1 | $10/year (2 months free) | — | Unlimited |
| **Lifetime** | — | — | $150 (15 years) | Unlimited |

#### Plan Definitions

##### Basic Plan (Tier 1)
- **Monthly price**: Admin-configurable (default $0–$5)
- **Duration**: Recurring monthly
- **Article access**: Admin-configurable limit per month (default: 2 articles)
- **Features**: Access to free magazines, limited article access
- **Use case**: Entry-level access for casual readers

##### Premium Plan (Tier 2)
- **Monthly price**: $1/month
- **Annual price**: $10/year (2 months free compared to monthly)
- **Duration**: Recurring (monthly or annual billing)
- **Article access**: Unlimited
- **Features**: Access to all magazines, exclusive content, ad-free experience
- **Use case**: Full access for regular readers

##### Lifetime Plan (Tier 3)
- **Lifetime price**: $150 (one-time)
- **Duration**: 15 years from purchase date
- **Article access**: Unlimited
- **Features**: All Premium features, permanent access for 15 years
- **Use case**: Long-term commitment for dedicated readers

### 6.2 Plan Entity & Features

#### SubscriptionPlan Entity

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `slug` | String | URL-friendly unique identifier |
| `name` | JSON | Multilingual plan name |
| `description` | JSON | Multilingual description |
| `price_monthly` | Decimal | Monthly price (admin-configurable for Basic) |
| `price_yearly` | Decimal | Yearly price ($10 for Premium) |
| `price_lifetime` | Decimal | One-time lifetime access ($150 for Lifetime) |
| `currency` | String | Currency code (USD default) |
| `duration_days` | Integer | Subscription duration (30 for monthly, 365 for yearly, 5475 for lifetime/15 years) |
| `is_active` | Boolean | Plan available for signup |
| `is_default` | Boolean | Default for new registrations |
| `tier_level` | Integer | Hierarchy (1=Basic, 2=Premium, 3=Lifetime) |
| `max_articles_per_month` | Integer | Article limit per month (null = unlimited, default 2 for Basic) |
| `stripe_price_id_monthly` | String | Stripe price ID |
| `stripe_price_id_yearly` | String | Stripe price ID |
| `stripe_price_id_lifetime` | String | Stripe one-time price ID |
| `metadata` | JSON | Flexible additional data |
| `sort_order` | Integer | Display order |
| `created_at` | DateTime | Creation timestamp |
| `updated_at` | DateTime | Last update timestamp |

#### PlanFeature Entity

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `plan_id` | UUID | Foreign key to SubscriptionPlan |
| `feature_key` | String | Machine-readable key |
| `feature_value` | JSON | Feature value (boolean, number, etc.) |
| `display_name` | JSON | Multilingual display name |
| `display_description` | JSON | Multilingual description |
| `created_at` | DateTime | Creation timestamp |

#### Standard Feature Keys

| Key | Description | Value Type | Basic | Premium | Lifetime |
|-----|-------------|------------|-------|---------|----------|
| `access_premium_magazines` | Full access to premium magazines | Boolean | No | Yes | Yes |
| `access_premium_articles` | Full access to premium articles | Boolean | No | Yes | Yes |
| `unlimited_articles` | Unlimited article access per month | Boolean | No | Yes | Yes |
| `download_pdf` | Download magazines as PDF | Boolean | No | Yes | Yes |
| `ad_free` | No advertisements | Boolean | No | Yes | Yes |
| `exclusive_content` | Access to exclusive articles | Boolean | No | Yes | Yes |
| `early_access` | Read before public release | Boolean | No | Yes | Yes |
| `multi_language_access` | All language versions | Boolean | Yes | Yes | Yes |

### 6.2 Access Control Logic

#### Access Resolution Algorithm

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ACCESS CONTROL RESOLUTION                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  USER REQUESTS ARTICLE                                                       │
│       │                                                                      │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ STEP 1: Check User Subscription Status                                │    │
│  │ - If no subscription: Return 'preview_only'                           │    │
│  │ - If Lifetime (Tier 3): Return 'full'                                │    │
│  │ - If Premium (Tier 2): Return 'full'                                 │    │
│  │ - If Basic (Tier 1): Check article count quota                        │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ STEP 2: Basic Plan Article Quota Check                               │    │
│  │ - Query UserArticleAccess for articles read this month               │    │
│  │ - If count < max_articles_per_month: Return 'full'                  │    │
│  │ - If count >= max_articles_per_month: Return 'quota_exceeded'        │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ STEP 3: Fallback for Non-subscribers                                 │    │
│  │ - Return 'preview_only' (first 2 pages)                              │    │
│  │ - Show paywall prompt to upgrade                                      │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│  ACCESS LEVELS:                                                              │
│  - 'full': Complete access to all pages + media                              │
│  - 'preview_only': Access to preview pages only                              │
│  - 'quota_exceeded': Show "upgrade to read more" prompt                      │
│  - 'none': No access (show paywall)                                          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Plan Tier Hierarchy

```
TIER 3: Lifetime (tier_level = 3)
  ├─ All Premium features
  ├─ Unlimited article access
  ├─ 15-year permanent access
  └─ One-time payment ($150)

TIER 2: Premium (tier_level = 2)
  ├─ All Basic features
  ├─ Unlimited article access
  ├─ Premium magazines access
  ├─ Exclusive content
  ├─ Ad-free experience
  └─ PDF downloads

TIER 1: Basic (tier_level = 1)
  ├─ Limited article access (admin-configurable, default 2/month)
  └─ Access to free magazines only

TIER 0: Free (tier_level = 0)
  ├─ Public articles only
  ├─ Preview pages only
  └─ Standard ads
```

### 6.3 Plan-Magazine/Article Associations

#### PlanMagazineAccess Entity

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `plan_id` | UUID | Foreign key to SubscriptionPlan |
| `magazine_id` | UUID | Foreign key to Magazine |
| `access_level` | Enum | `full`, `preview_only`, `none` |
| `preview_page_count` | Integer | Pages to show for preview_only |
| `created_at` | DateTime | Creation timestamp |

#### PlanArticleAccess Entity

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `plan_id` | UUID | Foreign key to SubscriptionPlan |
| `article_id` | UUID | Foreign key to MagazineArticle |
| `access_level` | Enum | `full`, `preview_only`, `none` |
| `preview_page_count` | Integer | Pages to show for preview_only |
| `created_at` | DateTime | Creation timestamp |

### 6.4 Stripe Payment Integration

#### Stripe Checkout Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        STRIPE PAYMENT FLOW                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  USER CLICKS "SUBSCRIBE"                                                     │
│       │                                                                      │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 1. CREATE STRIPE CHECKOUT SESSION (Django Backend)                  │    │
│  │    POST /api/v1/payments/create-checkout-session                      │    │
│  │    {                                                                │    │
│  │      plan_id: "uuid",                                                │    │
│  │      billing_cycle: "monthly" | "yearly",                           │    │
│  │      success_url: "/account?payment=success",                        │    │
│  │      cancel_url: "/plans?payment=cancelled"                          │    │
│  │    }                                                                │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 2. REDIRECT TO STRIPE CHECKOUT                                       │    │
│  │    - Display plan details                                            │    │
│  │    - Collect payment method                                          │    │
│  │    - Apply coupons/discounts                                         │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 3. PAYMENT SUCCESS                                                   │    │
│  │    - Stripe processes payment                                        │    │
│  │    - Webhook sent: checkout.session.completed                        │    │
│  │    - Create/update UserSubscription record                          │    │
│  │    - Grant access to plan content                                    │    │
│  │    - Send confirmation email                                         │    │
│  └───────────────────────────────┬─────────────────────────────────────┘    │
│                                  │                                            │
│                                  ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │ 4. SUBSCRIPTION MANAGEMENT                                           │    │
│  │    - Handle billing cycles (monthly/yearly)                          │    │
│  │    - Process renewals via Stripe webhooks                            │    │
│  │    - Handle failed payments                                          │    │
│  │    - Process cancellations                                           │    │
│  │    - Apply upgrades/downgrades                                       │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Stripe Webhook Events

| Event | Handler Action |
|-------|---------------|
| `checkout.session.completed` | Create subscription, grant access |
| `invoice.payment_succeeded` | Update subscription dates |
| `invoice.payment_failed` | Mark payment failed, notify user |
| `customer.subscription.updated` | Sync plan changes |
| `customer.subscription.deleted` | Revoke access, mark expired |
| `coupon.applied` | Apply discount to plan |

#### Subscription Entity

| Field | Type | Description |
|-------|------|-------------|
| `id` | UUID | Primary key |
| `user_id` | UUID | Foreign key to User |
| `plan_id` | UUID | Foreign key to SubscriptionPlan |
| `status` | Enum | `active`, `cancelled`, `expired`, `trial`, `pending` |
| `starts_at` | DateTime | Subscription start |
| `ends_at` | DateTime | Subscription end |
| `cancelled_at` | DateTime | Cancellation timestamp |
| `auto_renew` | Boolean | Auto-renewal enabled |
| `stripe_subscription_id` | String | Stripe subscription ID |
| `stripe_customer_id` | String | Stripe customer ID |
| `stripe_session_id` | String | Last checkout session |
| `payment_method` | String | Last payment method type |
| `last_payment_at` | DateTime | Last successful payment |
| `next_payment_at` | DateTime | Next scheduled payment |
| `created_at` | DateTime | Creation timestamp |
| `updated_at` | DateTime | Last update timestamp |

---

## 7. Frontend UX Specifications

### 7.1 Public Pages

#### 7.1.1 Homepage

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ HEADER                                                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│ [Logo]  Magazine  Articles  Plans  [Language ▼]  [Login]  [Subscribe]        │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ HERO SECTION                                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────┐  ┌────────────────────────────┐  │
│  │                                      │  │  LATEST ISSUE              │  │
│  │   [Featured Magazine Cover Image]    │  │  ┌────────────────────────┐│  │
│  │                                      │  │  │ [Cover Thumb]          ││  │
│  │   Featured: Vartalaap                │  │  │ April 2026 | Vol.5 Iss.4││  │
│  │   April 2026                         │  │  └────────────────────────┘│  │
│  │   Vol. 5, Issue 4                    │  │  ┌────────────────────────┐│  │
│  │                                      │  │  │ [Cover Thumb]          ││  │
│  │   [Read Now]  [Subscribe]            │  │  │ March 2026 | Vol.5 Iss.3││  │
│  │                                      │  │  └────────────────────────┘│  │
│  └──────────────────────────────────────┘  └────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ LATEST MAGAZINES                                                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐          │
│  │ [Cover] │  │ [Cover] │  │ [Cover] │  │ [Cover] │  │ [Cover] │          │
│  │         │  │         │  │         │  │         │  │         │          │
│  │ Title   │  │ Title   │  │ Title   │  │ Title   │  │ Title   │          │
│  │ Vol.X   │  │ Vol.X   │  │ Vol.X   │  │ Vol.X   │  │ Vol.X   │          │
│  │ Iss.X   │  │ Iss.X   │  │ Iss.X   │  │ Iss.X   │  │ Iss.X   │          │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘  └─────────┘          │
│                                                                             │
│  [View All Magazines →]                                                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ FEATURES SECTION                                                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐           │
│  │     🎧          │  │     📺          │  │     📱          │           │
│  │  Audio Support  │  │   YouTube       │  │  Multi-language │           │
│  │                 │  │   Integration   │  │                 │           │
│  │  Listen to      │  │                 │  │  Read in your   │           │
│  │  articles with  │  │  Watch related  │  │  preferred      │           │
│  │  audio narration│  │  videos inline  │  │  language       │           │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ SUBSCRIPTION CTA                                                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│           Unlock Premium Access                                              │
│                                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                      │
│  │    Free      │  │   Premium    │  │  Enterprise  │                      │
│  │    ₹0        │  │   ₹199/mo    │  │   ₹999/mo    │                      │
│  │              │  │  ★ Popular   │  │              │                      │
│  │ • Limited    │  │ • Unlimited  │  │ • Everything  │                      │
│  │   articles   │  │   access     │  │   in Premium  │                      │
│  │ • With ads   │  │ • Ad-free    │  │ • Family (5)  │                      │
│  │              │  │ • Downloads  │  │ • Priority    │                      │
│  │ [Get Free]   │  │ [Subscribe]  │  │   support     │                      │
│  └──────────────┘  └──────────────┘  └──────────────┘                      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ FOOTER                                                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│ About | Contact | Privacy | Terms | Sitemap                    [Social]    │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Homepage Specifications

| Element | Specification |
|---------|---------------|
| Header Height | 64px (desktop), 56px (mobile) |
| Hero Section | 100vh max, 60vh min |
| Magazine Grid | 5 columns (desktop), 3 (tablet), 2 (mobile) |
| Card Aspect Ratio | 3:4 (cover image) |
| Featured Magazine | 60% width, latest issue sidebar 40% |
| Section Spacing | 80px (desktop), 48px (mobile) |

#### 7.1.2 Magazine Listing Page

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ HEADER                                                                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ BREADCRUMB: Home > Magazines                                                 │
├─────────────────────────────────────────────────────────────────────────────┤

┌─────────────────────────────────────────────────────────────────────────────┐
│ PAGE HEADER                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Magazines                                                                   │
│  Browse our collection of magazines in Telugu, English, and Hindi           │
│                                                                             │
│  ┌─────────────────┐  Sort by: [Latest ▼]  Filter: [All ▼]                 │
│  │ 🔍 Search...    │                                                        │
│  └─────────────────┘                                                        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ CATEGORY TABS                                                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  [All] [Politics] [Culture] [Business] [Sports] [Technology] [Entertainment]│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ MAGAZINE GRID                                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐               │
│  │ ┌────────────┐ │  │ ┌────────────┐ │  │ ┌────────────┐ │               │
│  │ │            │ │  │ │            │ │  │ │            │ │               │
│  │ │   COVER    │ │  │ │   COVER    │ │  │ │   COVER    │ │               │
│  │ │   IMAGE    │ │  │ │   IMAGE    │ │  │ │   IMAGE    │ │               │
│  │ │            │ │  │ │            │ │  │ │            │ │               │
│  │ │ [Premium]  │ │  │ │            │ │  │ │ [Premium]  │ │               │
│  │ └────────────┘ │  │ └────────────┘ │  │ └────────────┘ │               │
│  │                │  │                │  │                │                 │
│  │ Vartalaap      │  │ Andhra Bhoomi  │  │ Jansatta       │               │
│  │ Vol.5, Iss.4   │  │ Vol.12, Iss.2  │  │ Vol.8, Iss.15  │               │
│  │ April 2026     │  │ March 2026     │  │ March 2026     │               │
│  │ 15 articles    │  │ 20 articles    │  │ 18 articles    │               │
│  │                │  │                │  │                │                 │
│  │ [Preview] [📖] │  │ [Read] [📖]    │  │ [Subscribe]    │               │
│  └────────────────┘  └────────────────┘  └────────────────┘               │
│                                                                             │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐               │
│  │       ...      │  │       ...      │  │       ...      │               │
│  └────────────────┘  └────────────────┘  └────────────────┘               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ PAGINATION                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Showing 1-12 of 156 magazines                          [←] 1 2 3 ... 13 [→]│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Magazine Listing Specifications

| Element | Specification |
|---------|---------------|
| Grid Columns | 3 (desktop), 2 (tablet), 1 (mobile) |
| Card Width | Fluid, min 280px |
| Cover Aspect | 3:4 |
| Cards per Page | 12 |
| Filter Dropdown | Category, Year, Language |
| Sort Options | Latest, Oldest, A-Z, Most Articles |
| Loading | Skeleton cards with shimmer |

#### 7.1.3 Magazine Detail Page

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ HEADER                                                                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ BREADCRUMB: Home > Magazines > Vartalaap > April 2026                       │
├─────────────────────────────────────────────────────────────────────────────┤

┌─────────────────────────────────────────────────────────────────────────────┐
│ MAGAZINE HERO                                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────┐                                                        │
│  │                  │   Vartalaap                                           │
│  │                  │   Vol. 5, Issue 4 | April 2026                        │
│  │   COVER IMAGE    │                                                        │
│  │   (Large)        │   ┌─────────────────────────────────────────────┐     │
│  │                  │   │ 📅 April 1, 2026 | 15 Articles | 45 pages  │     │
│  │                  │   └─────────────────────────────────────────────┘     │
│  │                  │                                                        │
│  │                  │   Categories: Politics, Culture                      │
│  │                  │   Tags: Telangana, Elections, Arts                    │
│  │                  │                                                        │
│  │                  │   [📖 Read Magazine]  [⭐ Add to Favorites]           │
│  │                  │   [🔗 Share]                                           │
│  └──────────────────┘                                                        │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ 🔒 Premium Content: Subscribe to unlock full access                  │   │
│  │ [View Plans]  [Preview Magazine]                                      │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ TABLE OF CONTENTS                                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────┬──────────────────────────────────────────────────┬──────────────┐  │
│  │ #   │ Article Title                                    │ Pages | Media │  │
│  ├─────┼──────────────────────────────────────────────────┼──────────────┤  │
│  │ 1   │ 📌 Telangana Elections 2026: A Comprehensive...  │ 1-2  🎬 📻   │  │
│  │ 2   │ Cultural Renaissance in Hyderabad                │ 3-4  📻      │  │
│  │ 3   │ 📌 Tech Startups Boom in Andhra Pradesh           │ 5-7  🎬      │  │
│  │ 4   │ Sports: Golden Year for Telugu Athletes          │ 8-9          │  │
│  │ 5   │ 🔒 Business Leaders Speak Out                     │ 10-12 🔒    │  │
│  │     │ (Premium)                                         │              │  │
│  │ 6   │ 📌 Heritage Sites of Telangana                    │ 13-15 🎬    │  │
│  │ ... │ ...                                               │ ...          │  │
│  └─────┴──────────────────────────────────────────────────┴──────────────┘  │
│                                                                             │
│  Legend: 🎬 YouTube  📻 Audio  🔒 Premium/Locked                          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ RELATED MAGAZINES                                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐                   │
│  │ [Cover]  │  │ [Cover]  │  │ [Cover]  │  │ [Cover]  │                   │
│  │ Mar 2026 │  │ Feb 2026 │  │ Jan 2026 │  │ Dec 2025 │                   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘                   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Magazine Detail Specifications

| Element | Specification |
|---------|---------------|
| Cover Size | 400x533px (desktop), full-width (mobile) |
| Article Table | Full-width, horizontal scroll on mobile |
| Row Height | 56px |
| Locked Article | Blurred title, lock icon, upgrade prompt |
| Media Icons | Small badges next to article title |

#### 7.1.4 Article Reader Page

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ HEADER (Minimal - sticky)                                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│ [←] Vartalaap | Article 1 of 15    [🔊] [⚙️] [🔗] [≡ TOC]                  │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ READER LAYOUT                                                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────┐ ┌────────┐ │
│  │                                                              │ │ MEDIA  │ │
│  │  ┌────────────────────────────────────────────────────┐     │ │ PANEL  │ │
│  │  │                                                    │     │ │        │ │
│  │  │         PDF PAGE RENDER (PDF.js)                   │     │ │ 🎬 Vid │ │
│  │  │                                                    │     │ │        │ │
│  │  │                                                    │     │ │ 📻 Aud │ │
│  │  │         [Page 1 of 45]                             │     │ │        │ │
│  │  │                                                    │     │ │ ────── │ │
│  │  └────────────────────────────────────────────────────┘     │ │        │ │
│  │                                                              │ │ 🔗 Lin │ │
│  │  ┌────────────────────────────────────────────────────┐     │ │        │ │
│  │  │  [◀ Prev Article]    Page 1 of 45    [Next ▶]     │     │ │        │ │
│  │  └────────────────────────────────────────────────────┘     │ │        │ │
│  │                                                              │ │ [Close]│ │
│  └──────────────────────────────────────────────────────────────┘ └────────┘ │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ READER CONTROLS                                                        │   │
│  │                                                                        │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐  │   │
│  │  │  🔍-    │  │  🔍+    │  │  ⬜ Fit   │  │ 🌙 Dark │  │  🔍     │  │   │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └─────────┘  │   │
│  │                                                                        │   │
│  │  Language: [Telugu ▼]    Font: [Noto Serif ▼]    Size: [16px ▼]      │   │
│  │                                                                        │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Reader Specifications

| Element | Specification |
|---------|---------------|
| PDF Container | 70% width (desktop), full-width (mobile) |
| Media Panel | 30% width, collapsible (desktop); bottom sheet (mobile) |
| Zoom Range | 50% - 400% |
| Page Navigation | Swipe, arrows, jump-to-page input |
| Reading Themes | Light, Dark, Sepia |
| Font Sizes | 12px, 14px, 16px, 18px, 20px, 24px |
| Media Panel Positions | Top, Bottom, Sidebar (user preference) |
| Audio Player | Fixed bottom bar when playing |

### 7.2 User Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ HEADER                                                                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ DASHBOARD LAYOUT                                                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────┐  ┌────────────────────────────────────────────┐   │
│  │ SIDEBAR             │  │ MAIN CONTENT                                │   │
│  │                     │  │                                             │   │
│  │ ┌─────────────────┐ │  │ Welcome back, {Name}!                      │   │
│  │ │ 📊 Overview     │ │  │                                             │   │
│  │ └─────────────────┘ │  │ ┌──────────────────────────────────────────┐ │   │
│  │ ┌─────────────────┐ │  │ │ YOUR SUBSCRIPTION                        │ │   │
│  │ │ 📚 My Library   │ │  │ │                                          │ │   │
│  │ └─────────────────┘ │  │ │ Plan: Premium                            │ │   │
│  │ ┌─────────────────┐ │  │ │ Status: Active                           │ │   │
│  │ │ 📰 Reading Hist │ │  │ │ Renews: May 1, 2026                      │ │   │
│  │ └─────────────────┘ │  │ │                                          │ │   │
│  │ ┌─────────────────┐ │  │ │ [Manage Plan] [Cancel]                   │ │   │
│  │ │ ⭐ Favorites    │ │  │ └──────────────────────────────────────────┘ │   │
│  │ └─────────────────┘ │  │                                             │   │
│  │ ┌─────────────────┐ │  │ ┌──────────────────────────────────────────┐ │   │
│  │ │ 💳 Payments     │ │  │ │ CONTINUE READING                         │ │   │
│  │ └─────────────────┘ │  │ │                                          │ │   │
│  │ ┌─────────────────┐ │  │ │ ┌────────┐ Vartalaap - Telangana...    │ │   │
│  │ │ ⚙️ Settings     │ │  │ │ │ [Cover]│ Page 12 of 45                 │ │   │
│  │ └─────────────────┘ │  │ │ └────────┘ [Continue Reading →]         │ │   │
│  │                     │  │ └──────────────────────────────────────────┘ │   │
│  │ ┌─────────────────┐ │  │                                             │   │
│  │ │ 🚪 Logout       │ │  │ ┌──────────────────────────────────────────┐ │   │
│  │ └─────────────────┘ │  │ │ RECENTLY ADDED                           │ │   │
│  │                     │  │ │                                          │ │   │
│  │                     │  │ │ ┌────────┐ ┌────────┐ ┌────────┐         │ │   │
│  │                     │  │ │ │[Cover] │ │[Cover] │ │[Cover] │         │ │   │
│  │                     │  │ │ └────────┘ └────────┘ └────────┘         │ │   │
│  │                     │  │ └──────────────────────────────────────────┘ │   │
│  └─────────────────────┘  └────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### Dashboard Specifications

| Element | Specification |
|---------|---------------|
| Sidebar Width | 240px (desktop), drawer (mobile) |
| Content Max Width | 1200px |
| Card Grid | 3 columns (desktop), 2 (tablet), 1 (mobile) |
| Subscription Card | Highlighted with plan color |
| Activity History | Infinite scroll, 20 items per page |

### 7.3 Subscription & Paywall Pages

#### 7.3.1 Plans Page

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ HEADER                                                                       │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ PLANS PAGE                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│                    Choose Your Plan                                         │
│                    Access premium content with our flexible plans           │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  [Monthly]  [Yearly - Save ~17%]  [Lifetime]                        │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐         │
│  │      BASIC      │  │    PREMIUM ★      │  │    LIFETIME     │         │
│  │                  │  │                  │  │                  │         │
│  │   {Admin Price}   │  │      $1           │  │     $150         │         │
│  │     /month       │  │     /month        │  │   one-time       │         │
│  │                  │  │   or $10/yr      │  │   (15 years)     │         │
│  │ ──────────────── │  │ ──────────────── │  │ ──────────────── │         │
│  │ ✓ {X} articles/mo│  │ ✓ Unlimited     │  │ ✓ Unlimited     │         │
│  │ ✓ Free magazines │  │ ✓ Premium access │  │ ✓ Premium access│         │
│  │ ✗ No downloads   │  │ ✓ Ad-free       │  │ ✓ Ad-free       │         │
│  │ ✗ Premium content│  │ ✓ PDF downloads  │  │ ✓ PDF downloads │         │
│  │                  │  │ ✓ Early access   │  │ ✓ Early access  │         │
│  │                  │  │ ✓ Exclusive      │  │ ✓ Exclusive     │         │
│  │                  │  │   content        │  │   content       │         │
│  │                  │  │                  │  │ ✓ 15 years      │         │
│  │                  │  │                  │  │   access        │         │
│  │   [Subscribe]    │  │   [Subscribe]     │  │   [Subscribe]   │         │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘         │
│                                                                             │
│  💳 Secure payment by Stripe                                               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ FAQ SECTION                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ▶ How do I cancel my subscription?                                         │
│  ▶ Can I switch plans later?                                               │
│  ▶ What payment methods are accepted?                                      │
│  ▶ Do you offer refunds?                                                   │
│  ▶ How long is Lifetime access valid?                                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 7.3.2 Paywall Modal (Article-Level)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  🔒                                                                         │
│  │                                                                       │   │
│  │  Unlock This Article                                                   │   │
│  │                                                                       │   │
│  │  ┌──────────────────────────────────────────────────────────────┐   │   │
│  │  │                                                                    │   │   │
│  │  │         [PDF Preview - First 2 pages shown]                    │   │   │
│  │  │                                                                    │   │   │
│  │  └──────────────────────────────────────────────────────────────┘   │   │
│  │                                                                       │   │
│  │  This article is part of the Premium section.                      │   │
│  │  Subscribe to continue reading.                                      │   │
│  │                                                                       │   │
│  │  ┌──────────────────────────────────────────────────────────────┐   │   │
│  │  │                                                                    │   │   │
│  │  │  ✓ Unlimited article access (Premium/Lifetime)                │   │   │
│  │  │  ✓ Ad-free reading experience                                 │   │   │
│  │  │  ✓ Download PDFs for offline reading                         │   │   │
│  │  │  ✓ Exclusive content access                                  │   │   │
│  │  │                                                                    │   │   │
│  │  └──────────────────────────────────────────────────────────────┘   │   │
│  │                                                                       │   │
│  │  Plans starting at just $1/month                                    │   │
│  │                                                                       │   │
│  │  [View All Plans]                                                     │   │
│  │                                                                       │   │
│  │  Already a subscriber? [Sign In]                                     │   │
│  │                                                                       │   │
│  │  [×]                                                                  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 7.4 Mobile Responsive Breakpoints

| Breakpoint | Width | Layout Adjustments |
|------------|-------|-------------------|
| Desktop | 1280px+ | Full layout, sidebar visible |
| Laptop | 1024px-1279px | Slightly compressed grid |
| Tablet | 768px-1023px | 2-column grid, collapsible sidebar |
| Mobile | 480px-767px | Single column, bottom sheets |
| Small Mobile | <480px | Minimal header, touch-optimized |

#### Mobile-Specific UX

| Element | Mobile Behavior |
|---------|----------------|
| Header | Hamburger menu, sticky |
| Magazine Grid | 2 columns, horizontal scroll |
| Reader | Full-screen, swipe navigation |
| Media Panel | Bottom sheet, drag to expand |
| Audio Player | Fixed bottom bar |
| Paywall | Full-screen modal |
| Subscription | Step-by-step wizard |

---

## 8. Backend Admin UX Specifications

### 8.1 Admin Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ADMIN HEADER                                                                │
├─────────────────────────────────────────────────────────────────────────────┤
│ [Logo] Magazine Admin    [Notifications 🔔]  [Admin Name ▼]  [View Site]   │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ ADMIN LAYOUT                                                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────┐  ┌────────────────────────────────────────────┐   │
│  │ SIDEBAR             │  │ MAIN CONTENT                                │   │
│  │                     │  │                                             │   │
│  │ ┌─────────────────┐ │  │ Dashboard                    [Today ▼]    │   │
│  │ │ 📊 Dashboard    │ │  │                                             │   │
│  │ └─────────────────┘ │  │ ┌──────────┐ ┌──────────┐ ┌──────────┐     │   │
│  │ ┌─────────────────┐ │  │ │ 📚      │ │ 👥      │ │ 💰      │     │   │
│  │ │ 📚 Magazines    │ │  │ │ Magazines│ │ Active   │ │ Revenue  │     │   │
│  │ │   └ All         │ │  │ │   156   │ │   2,847  │ │  ₹45.2K  │     │   │
│  │ │   └ Add New     │ │  │ └──────────┘ └──────────┘ └──────────┘     │   │
│  │ │   └ Categories  │ │  │                                             │   │
│  │ └─────────────────┘ │  │ ┌──────────┐ ┌──────────┐ ┌──────────┐     │   │
│  │ ┌─────────────────┐ │  │ │ 📰      │ │ 📧      │ │ ⭐      │     │   │
│  │ │ 📰 Articles     │ │  │ │ Articles │ │ New      │ │ Avg      │     │   │
│  │ │   └ All         │ │  │ │  2,340  │ │ Signups  │ │ Rating   │     │   │
│  │ │   └ Add New     │ │  │ └──────────┘ └──────────┘ └──────────┘     │   │
│  │ └─────────────────┘ │  │                                             │   │
│  │ ┌─────────────────┐ │  │ ┌──────────────────────────────────────────┐ │   │
│  │ │ 🎬 Media        │ │  │ │ RECENT ACTIVITY                          │ │   │
│  │ └─────────────────┘ │  │ │                                          │ │   │
│  │ ┌─────────────────┐ │  │ │ • Vartalaap May 2026 uploaded            │ │   │
│  │ │ 💳 Plans        │ │  │ │ • 15 new premium subscribers            │ │   │
│  │ │   └ All Plans  │ │  │ │ • "Telangana Elections" article flagged  │ │   │
│  │ │   └ Features   │ │  │ │ • System backup completed               │ │   │
│  │ │   └ Access      │ │  │ └──────────────────────────────────────────┘ │   │
│  │ └─────────────────┘ │  │                                             │   │
│  │ ┌─────────────────┐ │  │ ┌──────────────────────────────────────────┐ │   │
│  │ │ 👥 Users        │ │  │ │ PENDING TASKS                           │ │   │
│  │ │   └ All Users  │ │  │ │                                          │ │   │
│  │ │   └ Subscribers │ │  │ │ ☑ Review 3 flagged articles             │ │   │
│  │ └─────────────────┘ │  │ │ ☐ Approve 2 pending media                │ │   │
│  │ ┌─────────────────┐ │  │ │ ☐ Respond to support tickets (5)        │ │   │
│  │ │ 📧 Newsletters  │ │  │ └──────────────────────────────────────────┘ │   │
│  │ └─────────────────┘ │  │                                             │   │
│  │ ┌─────────────────┐ │  │ ┌──────────────────────────────────────────┐ │   │
│  │ │ 📈 Analytics    │ │  │ │ TOP MAGAZINES THIS MONTH                │ │   │
│  │ └─────────────────┘ │  │ │                                          │ │   │
│  │ ┌─────────────────┐ │  │ │ 1. Vartalaap        12,450 views        │ │   │
│  │ │ ⚙️ Settings     │ │  │ │ 2. Andhra Bhoomi    8,230 views         │ │   │
│  │ │   └ General     │ │  │ │ 3. Jansatta         6,890 views         │ │   │
│  │ │   └ SEO         │ │  │ └──────────────────────────────────────────┘ │   │
│  │ │   └ Payments    │ │  │                                             │   │
│  │ │   └ Storage     │ │  │                                             │   │
│  │ └─────────────────┘ │  │                                             │   │
│  └─────────────────────┘  └────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 8.2 Magazine Management Pages

#### 8.2.1 Magazine List Page

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ADMIN HEADER                                                                │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ MAGAZINES LIST                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Magazines > All Magazines                                                  │
│                                                                             │
│  [+ Add Magazine]                      [Search...]  [Status ▼]  [Date ▼]   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ☑  ┌───────┐  Title           │ Status    │ Articles │ Published │   │
│  │────┼────────┼──────────────────┼───────────┼──────────┼───────────┤   │
│  │ ☐  │[Cover]│ Vartalaap Apr 26 │ Published │   15     │ Apr 1, 26 │   │
│  │ ☐  │[Cover]│ Vartalaap Mar 26 │ Published │   14     │ Mar 1, 26 │   │
│  │ ☐  │[Cover]│ Vartalaap Feb 26 │ Published │   16     │ Feb 1, 26 │   │
│  │ ☐  │[Cover]│ Andhra Bhoomi Mar │ Published │   20     │ Mar 5, 26 │   │
│  │ ☐  │[Cover]│ Vartalaap May 26 │  Draft    │   12     │    -      │   │
│  │ ☐  │[Cover]│ Jansatta Mar 26  │ Archived  │   18     │ Mar 1, 26 │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Selected: 0    [Bulk Actions ▼]  [← 1 2 3 ... 13 →]                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 8.2.2 Add/Edit Magazine Page (Step Wizard)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ADMIN HEADER                                                                │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ ADD/EDIT MAGAZINE                                                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  ① Basic Info  ──────  ② Upload PDF  ──────  ③ Cover  ──────  ④ Review │  │
│  │     ●                    ○                    ○                    ○    │  │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  STEP 1: BASIC INFORMATION                                                  │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                                                                       │   │
│  │  Magazine Title (Telugu) *                                            │   │
│  │  [____________________________________________________________]      │   │
│  │                                                                       │   │
│  │  Magazine Title (English)                                             │   │
│  │  [____________________________________________________________]      │   │
│  │                                                                       │   │
│  │  Magazine Title (Hindi)                                               │   │
│  │  [____________________________________________________________]      │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────┐  ┌─────────────────────────────────┐    │   │
│  │  │ Edition Number *        │  │ Edition Date *                  │    │   │
│  │  │ [____5________________] │  │ [📅 Select Date____________]   │    │   │
│  │  └─────────────────────────┘  └─────────────────────────────────┘    │   │
│  │                                                                       │   │
│  │  Category *                                                           │   │
│  │  [Select Category ▼________________________________]                   │   │
│  │                                                                       │   │
│  │  Tags (comma-separated)                                               │   │
│  │  [politics, culture, telangana___________________________]           │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │   │
│  │  │ Content Access:  ○ Free  ● Premium                              │ │   │
│  │  └─────────────────────────────────────────────────────────────────┘ │   │
│  │                                                                       │   │
│  │  SEO Title (Telugu)                                                   │   │
│  │  [________________________________________________________________] │   │
│  │                                                                       │   │
│  │  SEO Description (Telugu)                                             │   │
│  │  [________________________________________________________________] │   │
│  │  [________________________________________________________________] │   │
│  │                                                                       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│                        [Cancel]                    [Save & Continue →]      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 8.2.3 PDF Upload Step

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ADD/EDIT MAGAZINE                                                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  ① Basic Info  ──────  ② Upload PDF  ──────  ③ Cover  ──────  ④ Review │  │
│  │     ✓                    ●                    ○                    ○    │  │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  STEP 2: UPLOAD PDF                                                         │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                                                                       │   │
│  │  ┌───────────────────────────────────────────────────────────────┐  │   │
│  │  │                                                                │  │   │
│  │  │                        📄                                      │  │   │
│  │  │                                                                │  │   │
│  │  │          Drag & drop your PDF here, or click to browse       │  │   │
│  │  │                                                                │  │   │
│  │  │                    Supported: PDF (max 100MB)                 │  │   │
│  │  │                                                                │  │   │
│  │  └───────────────────────────────────────────────────────────────┘  │   │
│  │                                                                       │   │
│  │  ─────────────────────────────────────────────────────────────────   │   │
│  │                                                                       │   │
│  │  OR                                                                  │   │
│  │                                                                       │   │
│  │  Import from URL:                                                    │   │
│  │  [________________________________________________________________] │   │
│  │                                                                       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ UPLOAD PROGRESS                                                      │   │
│  │                                                                       │   │
│  │  filename.pdf                        [████████████████░░░░░] 75%     │   │
│  │  Validating... ✓          Uploading... ✓         Processing...       │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────────┐ │   │
│  │  │  ✓ File validated (Valid PDF, 45 pages, 23.4 MB)               │ │   │
│  │  │  ✓ Uploaded to storage                                          │ │   │
│  │  │  ⟳ Extracting cover and analyzing content...                   │ │   │
│  │  └─────────────────────────────────────────────────────────────────┘ │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  ⚠️ NOTE: After upload, you'll be able to review and edit           │   │
│  │  automatically extracted articles.                                   │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│                        [← Back]                    [Save & Continue →]      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 8.2.4 Cover Preview Step

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ADD/EDIT MAGAZINE                                                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  ① Basic Info  ──────  ② Upload PDF  ──────  ③ Cover  ──────  ④ Review │  │
│  │     ✓                    ✓                    ●                    ○    │  │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  STEP 3: COVER IMAGE                                                        │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                                                                       │   │
│  │  ┌─────────────────────────┐   ┌─────────────────────────────────┐  │   │
│  │  │                         │   │ COVER PREVIEW                   │  │   │
│  │  │                         │   │                                 │  │   │
│  │  │    EXTRACTED COVER      │   │ ┌─────────────────────────────┐ │  │   │
│  │  │    (Auto from Page 1)   │   │ │                             │ │  │   │
│  │  │                         │   │ │                             │ │  │   │
│  │  │                         │   │ │       [COVER IMAGE]         │ │  │   │
│  │  │                         │   │ │                             │ │  │   │
│  │  │                         │   │ │                             │ │  │   │
│  │  │                         │   │ └─────────────────────────────┘ │  │   │
│  │  │                         │   │                                 │  │   │
│  │  │  Page: [ 1 ▼ ]          │   │  Vartalaap                      │  │   |
│  │  │                         │   │  Vol. 5, Issue 4                │  │   │
│  │  └─────────────────────────┘   │                                 │  │   │
│  │                                 └─────────────────────────────────┘  │   │
│  │                                                                       │   │
│  │  ┌───────────────────────────────────────────────────────────────┐  │   │
│  │  │  [Use Different Page]  [Upload Custom Cover]  [Use Extracted] │  │   │
│  │  └───────────────────────────────────────────────────────────────┘  │   │
│  │                                                                       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│                        [← Back]                    [Save & Continue →]      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

#### 8.2.5 Article Extraction & Review Step

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ADD/EDIT MAGAZINE                                                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  ① Basic Info  ──────  ② Upload PDF  ──────  ③ Cover  ──────  ④ Review │  │
│  │     ✓                    ✓                    ✓                    ●    │  │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  STEP 4: REVIEW & PUBLISH                                                   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ MAGAZINE DETAILS                                          [Edit]    │   │
│  │                                                                       │   │
│  │  Title: Vartalaap - April 2026                                       │   │
│  │  Edition: Vol. 5, Issue 4                                           │   │
│  │  Date: April 1, 2026                                                 │   │
│  │  Pages: 45                                                           │   │
│  │  Category: Politics, Culture                                         │   │
│  │  Access: Premium                                                     │   │
│  │  Cover: [Thumbnail]                                                   │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ EXTRACTED ARTICLES (15)                              [Re-extract]    │   │
│  │                                                                       │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │ ☑  #1  │ Pages 1-2   │ Telangana Elections 2026             │   │   │
│  │  │        │ Author: Staff Reporter │ 🎬 1 YouTube, 📻 1 Audio   │   │   │
│  │  ├───────────────────────────────────────────────────────────────┤   │   │
│  │  │ ☑  #2  │ Pages 3-4   │ Cultural Renaissance in Hyderabad     │   │   │
│  │  │        │ Author: K. Rao │ 📻 1 Audio                         │   │   │
│  │  ├───────────────────────────────────────────────────────────────┤   │   │
│  │  │ ☑  #3  │ Pages 5-7   │ Tech Startups Boom                   │   │   │
│  │  │        │ Author: Startup Desk │ 🎬 1 YouTube                  │   │   │
│  │  ├───────────────────────────────────────────────────────────────┤   │   │
│  │  │ ☑  #4  │ Pages 8-9   │ Sports: Golden Year                   │   │   │
│  │  │        │ Author: Sports Editor │ No media                      │   │   │
│  │  ├───────────────────────────────────────────────────────────────┤   │   │
│  │  │ ☐  #5  │ Pages 10-12 │ Business Leaders Speak Out           │   │   │
│  │  │        │ Author: Economy Desk │ [Unmark to exclude]            │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  │                                                                       │   │
│  │  Showing 5 of 15 articles                          [Load More ↓]     │   │
│  │                                                                       │   │
│  │  [Add Article Manually]                                              │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ PUBLISH OPTIONS                                                      │   │
│  │                                                                       │   │
│  │  ○ Save as Draft (publish later)                                     │   │
│  │  ● Publish Now (make available to users)                            │   │
│  │                                                                       │   │
│  │  ☑ Notify subscribers via email                                      │   │
│  │  ☑ Share on social media                                             │   │
│  │                                                                       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│                        [← Back]    [Save as Draft]    [Publish Now →]       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 8.3 Article Editor Pages

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ ARTICLE EDITOR                                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Magazine: Vartalaap - April 2026 > Article #1                              │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  [← Back to Magazine]                              [Preview] [Save] │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌─────────────────────┐  ┌────────────────────────────────────────────┐   │
│  │ TABS                │  │ EDITOR CONTENT                              │   │
│  │                     │  │                                             │   │
│  │ ● Details           │  │ ┌────────────────────────────────────────┐   │   │
│  │   Content           │  │ │ Title (Telugu) *                       │   │   │
│  │   Media             │  │ │ [Telangana Elections 2026: Complete___│   │   │
│  │   SEO               │  │ └────────────────────────────────────────┘   │   │
│  │                     │  │                                             │   │
│  │                     │  │ Title (English)                             │   │
│  │                     │  │ [Telangana Elections 2026: A Complete Guide_│   │   │
│  │                     │  │                                             │   │
│  │                     │  │ Title (Hindi)                                │   │
│  │                     │  │ [__________________________________________] │   │   │
│  │                     │  │                                             │   │
│  │ PDF PREVIEW         │  │ ┌────────────────┐ ┌────────────────────┐   │   │
│  │ ┌────────────────┐ │  │ │ Page Range *   │ │ Author             │   │   │
│  │ │                │ │  │ │ [1_____] - [2] │ │ [Staff Reporter___]│   │   │
│  │ │   [Page 1 of   │ │  │ └────────────────┘ └────────────────────┘   │   │
│  │ │    PDF shown]  │ │  │                                             │   │
│  │ │                │ │  │ Featured: [✓]                                │   │
│  │ │                │ │  │ Sort Order: [1___]                          │   │
│  │ │                │ │  │                                             │   │
│  │ └────────────────┘ │  │ Excerpt (Telugu)                            │   │
│  │                     │  │ [A comprehensive analysis of the upcoming___│   │   │
│  │  Page: [<] 1 [>]   │  │ __________________________________________] │   │   │
│  │                     │  │                                             │   │
│  │  [Fit] [Zoom +]    │  │ Read Time: 3 minutes (auto-calculated)      │   │
│  │                     │  │                                             │   │
│  │                     │  │ Access: ○ Free  ● Premium                   │   │
│  │                     │  │                                             │   │
│  │                     │  └──────────────────────────────────────────────│   │
│  │                     │  │                                             │   │
│  │                     │  │                                             │   │
│  │                     │  │                                             │   │
│  │                     │  │                                             │   │
│  │                     │  │                                             │   │
│  │                     │  │                                             │   │
│  └─────────────────────┘  └────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 8.4 Media Management Pages

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ MEDIA TAB (Article Editor)                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Article: Telangana Elections 2026                                         │
│                                                                             │
│  ATTACHED MEDIA                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  ┌────────────────────────────────────────────────────────────────┐  │   │
│  │  │ 🎬 YouTube Video                                   [Edit] [🗑]  │  │   │
│  │  │                                                                │  │   │
│  │  │  Video: Telangana Election Analysis 2026                      │  │   │
│  │  │  URL: youtube.com/watch?v=abc123                               │  │   │
│  │  │  Position: Sidebar  |  Clip: 0:00 - 5:30                       │  │   │
│  │  │  [▶ Preview]                                                   │  │   │
│  │  └────────────────────────────────────────────────────────────────┘  │   │
│  │  ┌────────────────────────────────────────────────────────────────┐  │   │
│  │  │ 📻 Audio Narration                                 [Edit] [🗑]  │  │   │
│  │  │                                                                │  │   │
│  │  │  File: narration_001.mp3                                        │  │   │
│  │  │  Duration: 4:32  |  Position: Top                               │  │   │
│  │  │  Generated: Yes (TTS)  |  Transcript: [View]                    │  │   │
│  │  │  [▶ Preview]  [🔊 Listen]                                       │  │   │
│  │  └────────────────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  [+ Add Media ▼]                                                            │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ADD YOUTUBE VIDEO                                                    │   │
│  │                                                                       │   │
│  │  YouTube URL or Video ID:                                            │   │
│  │  [https://youtube.com/watch?v=________________________] [Validate]   │   │
│  │                                                                       │   │
│  │  Title (optional):                                                   │   │
│  │  [________________________________________________________]          │   │
│  │                                                                       │   │
│  │  Position: [Sidebar ▼]                                               │   │
│  │  Clip Start (seconds): [0___]  Clip End: [330____]                   │   │
│  │  (Leave empty for full video)                                        │   │
│  │                                                                       │   │
│  │  [Cancel]                              [Add Video]                    │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ADD AUDIO                                                             │   │
│  │                                                                       │   │
│  │  Source:  ○ Upload File  ● Generate from Text (TTS)  ○ External URL  │   │
│  │                                                                       │   │
│  │  Language for TTS: [Telugu ▼]                                       │   │
│  │  Voice: [Male - Natural ▼]                                           │   │
│  │                                                                       │   │
│  │  Position: [Top ▼]                                                   │   │
│  │                                                                       │   │
│  │  [Preview Audio]                                                    │   │
│  │                                                                       │   │
│  │  [Cancel]                              [Generate Audio]               │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 8.5 Subscription Plan Manager

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ SUBSCRIPTION PLANS                                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Plans > All Plans                    [+ Create Plan]    [Search...]        │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │ ☐  Free          │ ₹0/mo      │ Tier 0 │ Active │ 1,240 users │ [Edit]│   │
│  │ ☐  Basic         │ ₹49/mo     │ Tier 1 │ Active │   580 users │ [Edit]│   │
│  │ ☐  Premium ★     │ ₹199/mo    │ Tier 2 │ Active │   847 users │ [Edit]│   │
│  │ ☐  Enterprise    │ ₹999/mo    │ Tier 3 │ Active │    89 users │ [Edit]│   │
│  │ ☐  Trial         │ ₹0 (7d)    │ Tier 0 │ Active │    23 users │ [Edit]│   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ EDIT PLAN: Premium                                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │  [Basics] [Pricing] [Features] [Access] [Stripe] [Design]          │   │
│  │    ●         ○        ○         ○         ○         ○               │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  BASICS                                                                     │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                                                                       │   │
│  │  Plan Name (Telugu) *                                                │   │
│  │  [____________________________________________________________]      │   │
│  │                                                                       │   │
│  │  Plan Name (English)                                                 │   │
│  │  [Premium_________________________________________________________] │   │
│  │                                                                       │   │
│  │  Slug: [premium_______________________________________________]     │   │
│  │  (URL-friendly identifier)                                           │   │
│  │                                                                       │   │
│  │  Description (Telugu)                                                │   │
│  │  [Get unlimited access to all premium content______________________] │   │
│  │  [__________________________________________________________________] │   │
│  │                                                                       │   │
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────────┐   │   │
│  │  │ Tier Level *    │  │ Status          │  │ Default Plan        │   │   │
│  │  │ [2______________│  │ [Active ▼]      │  │ [☐]                 │   │   │
│  │  └─────────────────┘  └─────────────────┘  └─────────────────────┘   │   │
│  │                                                                       │   │
│  │  ┌─────────────────┐  ┌─────────────────┐                             │   │
│  │  │ Trial Period    │  │ Sort Order      │                             │   │
│  │  │ [0_____] days   │  │ [2_________]    │                             │   │
│  │  └─────────────────┘  └─────────────────┘                             │   │
│  │                                                                       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│                        [← Back]                                           │   │
│                        [Cancel]                          [Save & Next →]   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ PRICING TAB                                                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                                                                       │   │
│  │  Currency: [INR ▼]  (Cannot be changed after creation)              │   │
│  │                                                                       │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │ MONTHLY PRICING                                                │   │   │
│  │  │                                                               │   │   │
│  │  │  Price: ₹ [_________199____________] per month                │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  │                                                                       │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │ YEARLY PRICING                                    Save 20%   │   │   │
│  │  │                                                               │   │   │
│  │  │  Price: ₹ [_________1999___________] per year                 │   │   │
│  │  │  Equivalent: ₹166.58/month                                    │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  │                                                                       │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │ LIFETIME PRICING (Optional)                                   │   │   │
│  │  │                                                               │   │   │
│  │  │  Price: ₹ [_________4999___________] one-time                 │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  │                                                                       │   │
│  │  ┌───────────────────────────────────────────────────────────────┐   │   │
│  │  │ LIMITS (Optional)                                            │   │   │
│  │  │                                                               │   │   │
│  │  │  Max articles/month: [Unlimited ▼]                           │   │   │
│  │  │  Max audio minutes/month: [Unlimited ▼]                      │   │   │
│  │  │  Max PDF downloads/month: [10_______________]               │   │   │
│  │  └───────────────────────────────────────────────────────────────┘   │   │
│  │                                                                       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│                        [← Back]                          [Save & Next →]    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ FEATURES TAB                                                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                                                                       │   │
│  │  Plan Features                                                       │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────┐     │   │
│  │  │ ☑ access_premium_magazines  │ Access to premium magazines │     │   │
│  │  │ ☑ access_premium_articles    │ Premium article access     │     │   │
│  │  │ ☑ download_pdf               │ Download PDFs              │     │   │
│  │  │ ☐ offline_reading            │ Offline reading            │     │   │
│  │  │ ☑ ad_free                    │ Ad-free experience         │     │   │
│  │  │ ☑ exclusive_content          │ Exclusive content          │     │   │
│  │  │ ☑ early_access               │ Early access to issues     │     │   │
│  │  │ ☐ multi_language_access      │ All languages              │     │   │
│  │  │ ☐ family_sharing             │ Family sharing (0)         │     │   │
│  │  └─────────────────────────────────────────────────────────────┘     │   │
│  │                                                                       │   │
│  │  [+ Add Custom Feature]                                             │   │
│  │                                                                       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│                        [← Back]                          [Save & Next →]    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│ ACCESS TAB                                                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐   │
│  │                                                                       │   │
│  │  DEFAULT ACCESS (Applied to all magazines/articles unless overridden)│   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────┐     │   │
│  │  │  Default Magazine Access:                                   │     │   │
│  │  │  ● Full Access  ○ Preview Only  ○ No Access (use paywall)   │     │   │
│  │  │  Preview Page Count: [2____] (for Preview Only)            │     │   │
│  │  └─────────────────────────────────────────────────────────────┘     │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────┐     │   │
│  │  │  EXCEPTION RULES (Override defaults for specific items)    │     │   │
│  │  └─────────────────────────────────────────────────────────────┘     │   │
│  │                                                                       │   │
│  │  ┌─────────────────────────────────────────────────────────────┐     │   │
│  │  │ MAGAZINE EXCEPTIONS                                         │     │   │
│  │  │                                                             │     │   │
│  │  │ ┌─────────────────────────────────────────────────────────┐ │     │   │
│  │  │ │ Magazine: Jansatta Special Edition                      │ │     │   │
│  │  │ │ Access: ○ Full  ● Preview Only  ○ No Access            │ │     │   │
│  │  │ │ Preview Pages: [3____]  [Remove]                       │ │     │   │
│  │  │ └─────────────────────────────────────────────────────────┘ │     │   │
│  │  │                                                             │     │   │
│  │  │ [+ Add Magazine Exception]                                  │     │   │
│  │  └─────────────────────────────────────────────────────────────┘     │   │
│  │                                                                       │   │
│  └──────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│                        [← Back]                          [Save & Next →]    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 9. API Endpoints

### 9.1 Magazine Management APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/admin/magazines` | Create new magazine |
| GET | `/api/v1/admin/magazines` | List all magazines (paginated) |
| GET | `/api/v1/admin/magazines/{id}` | Get magazine details |
| PUT | `/api/v1/admin/magazines/{id}` | Update magazine |
| DELETE | `/api/v1/admin/magazines/{id}` | Soft-delete (archive) magazine |
| POST | `/api/v1/admin/magazines/{id}/publish` | Publish magazine |
| POST | `/api/v1/admin/magazines/{id}/unpublish` | Unpublish magazine |
| POST | `/api/v1/admin/magazines/upload-pdf` | Upload PDF file |
| GET | `/api/v1/admin/magazines/{id}/pdf-info` | Get PDF metadata |
| POST | `/api/v1/admin/magazines/{id}/extract-cover` | Extract cover image |
| POST | `/api/v1/admin/magazines/{id}/extract-articles` | Trigger article extraction |

### 9.2 Article Management APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/admin/magazines/{id}/articles` | Create article |
| GET | `/api/v1/admin/magazines/{id}/articles` | List articles in magazine |
| GET | `/api/v1/admin/articles/{id}` | Get article details |
| PUT | `/api/v1/admin/articles/{id}` | Update article |
| DELETE | `/api/v1/admin/articles/{id}` | Delete article |
| POST | `/api/v1/admin/magazines/{id}/articles/reorder` | Reorder articles |
| POST | `/api/v1/admin/articles/bulk-update` | Bulk update articles |

### 9.3 Media Management APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/admin/articles/{id}/media` | Add media to article |
| GET | `/api/v1/admin/articles/{id}/media` | List media for article |
| PUT | `/api/v1/admin/articles/{id}/media/{mid}` | Update media |
| DELETE | `/api/v1/admin/articles/{id}/media/{mid}` | Delete media |
| POST | `/api/v1/admin/articles/{id}/media/upload-audio` | Upload audio file |
| POST | `/api/v1/admin/articles/{id}/media/generate-audio` | Generate TTS audio |
| POST | `/api/v1/admin/media/validate-youtube` | Validate YouTube URL |
| GET | `/api/v1/admin/media/youtube-info` | Get YouTube video info |

### 9.4 Subscription Plan APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/admin/plans` | Create plan |
| GET | `/api/v1/admin/plans` | List all plans |
| GET | `/api/v1/admin/plans/{id}` | Get plan with features |
| PUT | `/api/v1/admin/plans/{id}` | Update plan |
| DELETE | `/api/v1/admin/plans/{id}` | Soft-delete (deactivate) plan |
| POST | `/api/v1/admin/plans/{id}/features` | Add feature to plan |
| PUT | `/api/v1/admin/plans/{id}/features/{fid}` | Update feature |
| DELETE | `/api/v1/admin/plans/{id}/features/{fid}` | Remove feature |
| POST | `/api/v1/admin/plans/{id}/magazine-access` | Add magazine access |
| DELETE | `/api/v1/admin/plans/{id}/magazine-access/{aid}` | Remove magazine access |
| POST | `/api/v1/admin/plans/{id}/article-access` | Add article access |
| DELETE | `/api/v1/admin/plans/{id}/article-access/{aid}` | Remove article access |
| GET | `/api/v1/admin/plans/{id}/subscribers` | List plan subscribers |

### 9.5 Payment APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/payments/create-checkout-session` | Create Stripe checkout |
| POST | `/api/v1/payments/create-portal-session` | Create Stripe customer portal |
| POST | `/api/v1/payments/webhook` | Stripe webhook endpoint |
| GET | `/api/v1/payments/plans` | Get available plans (public) |
| GET | `/api/v1/payments/plans/{slug}` | Get plan details (public) |

### 9.6 User Subscription APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/user/subscription` | Get current subscription |
| POST | `/api/v1/user/subscription/cancel` | Cancel subscription |
| POST | `/api/v1/user/subscription/pause` | Pause auto-renewal |
| POST | `/api/v1/user/subscription/resume` | Resume auto-renewal |
| GET | `/api/v1/user/subscription/history` | Payment history |
| GET | `/api/v1/user/subscription/invoices` | Download invoices |

### 9.7 Public APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/magazines` | List published magazines |
| GET | `/api/v1/magazines/featured` | Featured magazines |
| GET | `/api/v1/magazines/categories` | List categories |
| GET | `/api/v1/magazines/{slug}` | Magazine details |
| GET | `/api/v1/magazines/{slug}/articles` | Articles in magazine |
| GET | `/api/v1/magazines/{slug}/articles/{id}` | Article with access check |
| GET | `/api/v1/magazines/{slug}/articles/{id}/media` | Article media |
| GET | `/api/v1/magazines/{slug}/pdf` | Get signed PDF URL |
| GET | `/api/v1/media/{id}/signed-url` | Get signed media URL |

### 9.8 API Request/Response Examples

#### Create Magazine

```http
POST /api/v1/admin/magazines
Content-Type: application/json
Authorization: Bearer {admin_token}

{
  "title_te": "వార్తలాప్",
  "title_en": "Vartalaap",
  "title_hi": "वार्तालाप",
  "edition_number": 5,
  "edition_date": "2026-04-01",
  "category": "politics,culture",
  "is_premium": true,
  "seo": {
    "title_te": "వార్తలాప్ - ఏప్రిల్ 2026",
    "description_te": "తెలుగులో అత్యుత్తమ వార్తలు మరియు విశ్లేషణలు"
  }
}

Response 201:
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title_te": "వార్తలాప్",
  "status": "draft",
  "created_at": "2026-04-10T12:00:00Z"
}
```

#### Get Magazine Articles

```http
GET /api/v1/magazines/vartalaap-april-2026/articles
Authorization: Bearer {user_token}

Response 200:
{
  "magazine_id": "550e8400-e29b-41d4-a716-446655440000",
  "magazine_title": "Vartalaap - April 2026",
  "total_articles": 15,
  "articles": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "article_number": 1,
      "title_te": "Telangana Elections 2026",
      "page_start": 1,
      "page_end": 2,
      "author": "Staff Reporter",
      "has_media": true,
      "media_types": ["youtube", "audio"],
      "is_accessible": true,
      "access_level": "full"
    }
  ],
  "pagination": {
    "page": 1,
    "per_page": 20,
    "total": 15,
    "total_pages": 1
  }
}
```

---

## 10. Database Schema (PostgreSQL)

### 10.1 Users Table (Extended)

```sql
CREATE TYPE auth_provider AS ENUM ('google', 'facebook', 'linkedin', 'x', 'local');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    full_name VARCHAR(255),
    avatar_url TEXT,
    auth_provider auth_provider DEFAULT 'local',
    provider_id VARCHAR(255),
    preferred_language VARCHAR(5) DEFAULT 'te',
    is_admin BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    email_verified_at TIMESTAMP WITH TIME ZONE,
    last_login_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_auth_provider ON users(auth_provider, provider_id);
```

### 10.2 Magazines Table

```sql
CREATE TYPE magazine_status AS ENUM ('draft', 'published', 'archived');

CREATE TABLE magazines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Multilingual titles
    title_te VARCHAR(500) NOT NULL,
    title_en VARCHAR(500),
    title_hi VARCHAR(500),
    subtitle_te VARCHAR(500),
    subtitle_en VARCHAR(500),
    subtitle_hi VARCHAR(500),

    -- URL slug
    slug VARCHAR(500) UNIQUE NOT NULL,

    -- Edition info
    edition_number INTEGER NOT NULL,
    edition_date DATE NOT NULL,

    -- Cover images
    cover_image_url TEXT,
    cover_image_thumbnail_url TEXT,

    -- PDF storage
    pdf_url TEXT NOT NULL,
    pdf_filename VARCHAR(255),
    pdf_page_count INTEGER NOT NULL DEFAULT 0,
    pdf_file_size_bytes BIGINT,
    pdf_hash VARCHAR(64),  -- SHA256 for duplicate detection

    -- Metadata
    category VARCHAR(100),
    tags JSONB DEFAULT '[]',
    is_premium BOOLEAN DEFAULT TRUE,
    metadata JSONB DEFAULT '{}',

    -- Publishing
    status magazine_status DEFAULT 'draft',
    published_at TIMESTAMP WITH TIME ZONE,

    -- SEO
    seo_title_te VARCHAR(500),
    seo_description_te TEXT,
    seo_title_en VARCHAR(500),
    seo_description_en TEXT,
    seo_title_hi VARCHAR(500),
    seo_description_hi TEXT,

    -- Audit
    created_by_id UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_magazines_status ON magazines(status);
CREATE INDEX idx_magazines_edition_date ON magazines(edition_date DESC);
CREATE INDEX idx_magazines_slug ON magazines(slug);
CREATE INDEX idx_magazines_category ON magazines(category);
CREATE INDEX idx_magazines_created_by ON magazines(created_by_id);
```

### 10.3 Magazine Articles Table

```sql
CREATE TABLE magazine_articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    magazine_id UUID NOT NULL REFERENCES magazines(id) ON DELETE CASCADE,

    article_number INTEGER NOT NULL,

    -- PDF page mapping
    page_start INTEGER NOT NULL,
    page_end INTEGER NOT NULL,

    -- Multilingual content
    title_te VARCHAR(500),
    title_en VARCHAR(500),
    title_hi VARCHAR(500),
    author VARCHAR(255),
    excerpt_te TEXT,
    excerpt_en TEXT,
    excerpt_hi TEXT,
    content_text_te TEXT,  -- For SEO and paywall preview
    content_text_en TEXT,
    content_text_hi TEXT,

    -- Organization
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_premium BOOLEAN DEFAULT TRUE,
    read_time_minutes INTEGER,

    -- SEO
    seo_title_te VARCHAR(500),
    seo_description_te TEXT,

    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(magazine_id, article_number),
    CONSTRAINT valid_page_range CHECK (page_end >= page_start AND page_start > 0)
);

CREATE INDEX idx_magazine_articles_magazine ON magazine_articles(magazine_id);
CREATE INDEX idx_magazine_articles_sort ON magazine_articles(magazine_id, sort_order);
CREATE INDEX idx_magazine_articles_featured ON magazine_articles(magazine_id, is_featured) WHERE is_featured = TRUE;
```

### 10.4 Article Media Table

```sql
CREATE TYPE media_type AS ENUM ('youtube', 'audio', 'image_gallery');
CREATE TYPE media_position AS ENUM ('top', 'inline', 'bottom', 'sidebar');

CREATE TABLE article_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Article reference
    article_id UUID NOT NULL REFERENCES magazine_articles(id) ON DELETE CASCADE,

    -- Media type
    media_type media_type NOT NULL,

    -- Multilingual labels
    title_te VARCHAR(255),
    title_en VARCHAR(255),
    title_hi VARCHAR(255),
    description_te TEXT,
    description_en TEXT,
    description_hi TEXT,

    -- YouTube fields
    youtube_video_id VARCHAR(20),
    youtube_start_time INTEGER,
    youtube_end_time INTEGER,

    -- Audio fields
    audio_file_url TEXT,
    audio_duration_seconds INTEGER,
    audio_generated BOOLEAN DEFAULT FALSE,
    audio_transcript_url TEXT,

    -- Image gallery
    image_urls JSONB DEFAULT '[]',

    -- Display
    display_position media_position DEFAULT 'bottom',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,

    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_youtube CHECK (
        media_type != 'youtube' OR youtube_video_id IS NOT NULL
    ),
    CONSTRAINT valid_audio CHECK (
        media_type != 'audio' OR audio_file_url IS NOT NULL
    )
);

CREATE INDEX idx_article_media_article ON article_media(article_id);
CREATE INDEX idx_article_media_active ON article_media(article_id, is_active) WHERE is_active = TRUE;
```

### 10.5 Subscription Plans Table

```sql
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(100) UNIQUE NOT NULL,

    -- Multilingual names
    name_te VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    name_hi VARCHAR(255),
    description_te TEXT,
    description_en TEXT,
    description_hi TEXT,

    -- Pricing
    -- Basic: price_monthly configurable (admin sets), no yearly/lifetime
    -- Premium: price_monthly = 1.00, price_yearly = 10.00
    -- Lifetime: price_lifetime = 150.00
    price_monthly DECIMAL(10, 2) NOT NULL DEFAULT 0,
    price_yearly DECIMAL(10, 2),
    price_lifetime DECIMAL(10, 2),
    currency VARCHAR(3) DEFAULT 'USD',
    duration_days INTEGER DEFAULT 30,  -- 30=monthly, 365=yearly, 5475=lifetime(15years)

    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_default BOOLEAN DEFAULT FALSE,

    -- Hierarchy and limits
    -- Tier 1: Basic - admin-configurable article limit (default 2/month)
    -- Tier 2: Premium - unlimited articles, $1/month or $10/year
    -- Tier 3: Lifetime - unlimited articles, $150 one-time
    tier_level INTEGER NOT NULL DEFAULT 1,
    max_articles_per_month INTEGER DEFAULT 2,  -- null = unlimited

    -- Payment integration
    stripe_price_id_monthly VARCHAR(255),
    stripe_price_id_yearly VARCHAR(255),
    stripe_price_id_lifetime VARCHAR(255),
    stripe_product_id VARCHAR(255),

    -- Display
    sort_order INTEGER DEFAULT 0,
    highlight_color VARCHAR(7),  -- Hex color for UI

    -- Flexible metadata
    metadata JSONB DEFAULT '{}',

    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_subscription_plans_active ON subscription_plans(is_active);
CREATE INDEX idx_subscription_plans_tier ON subscription_plans(tier_level);
CREATE INDEX idx_subscription_plans_default ON subscription_plans(is_default) WHERE is_default = TRUE;
```

### 10.6 Plan Features Table

```sql
CREATE TABLE plan_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID NOT NULL REFERENCES subscription_plans(id) ON DELETE CASCADE,
    feature_key VARCHAR(100) NOT NULL,
    feature_value JSONB NOT NULL DEFAULT 'true',

    -- Multilingual display
    display_name_te VARCHAR(255),
    display_name_en VARCHAR(255),
    display_name_hi VARCHAR(255),
    display_description_te TEXT,
    display_description_en TEXT,
    display_description_hi TEXT,

    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(plan_id, feature_key)
);

CREATE INDEX idx_plan_features_plan ON plan_features(plan_id);
```

### 10.7 Plan Access Control Tables

```sql
CREATE TYPE access_level AS ENUM ('full', 'preview_only', 'none');

CREATE TABLE plan_magazine_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID NOT NULL REFERENCES subscription_plans(id) ON DELETE CASCADE,
    magazine_id UUID NOT NULL REFERENCES magazines(id) ON DELETE CASCADE,
    access_level access_level NOT NULL DEFAULT 'full',
    preview_page_count INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(plan_id, magazine_id)
);

CREATE TABLE plan_article_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID NOT NULL REFERENCES subscription_plans(id) ON DELETE CASCADE,
    article_id UUID NOT NULL REFERENCES magazine_articles(id) ON DELETE CASCADE,
    access_level access_level NOT NULL DEFAULT 'full',
    preview_page_count INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(plan_id, article_id)
);

CREATE INDEX idx_plan_magazine_access_plan ON plan_magazine_access(plan_id);
CREATE INDEX idx_plan_magazine_access_magazine ON plan_magazine_access(magazine_id);
CREATE INDEX idx_plan_article_access_plan ON plan_article_access(plan_id);
CREATE INDEX idx_plan_article_access_article ON plan_article_access(article_id);
```

### 10.8 User Subscriptions Table

```sql
CREATE TYPE subscription_status AS ENUM ('active', 'cancelled', 'expired', 'pending', 'paused');

CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES subscription_plans(id),

    status subscription_status NOT NULL DEFAULT 'active',
    subscription_type VARCHAR(20) NOT NULL,  -- 'monthly', 'yearly', 'lifetime'
    -- Basic Plan: 'monthly' only
    -- Premium Plan: 'monthly' or 'yearly'
    -- Lifetime Plan: 'lifetime'

    -- Duration
    starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ends_at TIMESTAMP WITH TIME ZONE,
    cancelled_at TIMESTAMP WITH TIME ZONE,
    auto_renew BOOLEAN DEFAULT TRUE,

    -- Stripe
    stripe_customer_id VARCHAR(255),
    stripe_subscription_id VARCHAR(255),
    stripe_session_id VARCHAR(255),

    -- Payment tracking
    payment_method VARCHAR(50),
    last_payment_at TIMESTAMP WITH TIME ZONE,
    next_payment_at TIMESTAMP WITH TIME ZONE,
    total_paid DECIMAL(10, 2) DEFAULT 0,

    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_subscriptions_user ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_active ON user_subscriptions(user_id, status) WHERE status IN ('active', 'paused');
CREATE INDEX idx_user_subscriptions_plan ON user_subscriptions(plan_id);
```

### 10.6b User Article Reads Table (for Basic Plan Quota Tracking)

```sql
CREATE TABLE user_article_reads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    article_id UUID NOT NULL REFERENCES magazine_articles(id) ON DELETE CASCADE,

    -- Track reads per calendar month
    read_month DATE NOT NULL,  -- First day of the month (e.g., 2026-04-01)
    read_count INTEGER NOT NULL DEFAULT 1,
    first_read_at TIMESTAMP WITH TIME ZONE NOT NULL,
    last_read_at TIMESTAMP WITH TIME ZONE NOT NULL,

    -- Audit
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    UNIQUE(user_id, article_id, read_month)
);

CREATE INDEX idx_user_article_reads_user_month ON user_article_reads(user_id, read_month);
CREATE INDEX idx_user_article_reads_article ON user_article_reads(article_id);
```

### 10.9 Trigger Functions

```sql
-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers
CREATE TRIGGER magazine_updated_at BEFORE UPDATE ON magazines FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER article_updated_at BEFORE UPDATE ON magazine_articles FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER media_updated_at BEFORE UPDATE ON article_media FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER plan_updated_at BEFORE UPDATE ON subscription_plans FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER subscription_updated_at BEFORE UPDATE ON user_subscriptions FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Access check function
CREATE OR REPLACE FUNCTION check_user_content_access(
    p_user_id UUID,
    p_magazine_id UUID,
    p_article_id UUID DEFAULT NULL
) RETURNS access_level AS $$
DECLARE
    v_subscription user_subscriptions%ROWTYPE;
    v_magazine magazines%ROWTYPE;
    v_article magazine_articles%ROWTYPE;
    v_plan subscription_plans%ROWTYPE;
    v_magazine_access plan_magazine_access%ROWTYPE;
    v_article_access plan_article_access%ROWTYPE;
    v_access access_level;
    v_articles_read_this_month INTEGER;
    v_current_month DATE;
BEGIN
    -- Get magazine
    SELECT * INTO v_magazine FROM magazines WHERE id = p_magazine_id;

    -- If magazine is free, grant full access
    IF v_magazine.is_premium = FALSE THEN
        RETURN 'full';
    END IF;

    -- If no user, return preview only
    IF p_user_id IS NULL THEN
        RETURN 'preview_only';
    END IF;

    -- Get active subscription
    SELECT * INTO v_subscription
    FROM user_subscriptions
    WHERE user_id = p_user_id AND status IN ('active', 'trial', 'paused')
    ORDER BY created_at DESC LIMIT 1;

    -- If no subscription, return preview only
    IF NOT FOUND THEN
        RETURN 'preview_only';
    END IF;

    -- Get plan
    SELECT * INTO v_plan FROM subscription_plans WHERE id = v_subscription.plan_id;

    -- Lifetime (Tier 3) or Premium (Tier 2) get full access
    IF v_plan.tier_level >= 2 THEN
        RETURN 'full';
    END IF;

    -- Basic Plan (Tier 1): Check article quota
    IF v_plan.tier_level = 1 THEN
        -- Calculate current month
        v_current_month := DATE_TRUNC('month', CURRENT_DATE);

        -- Count articles read this month
        SELECT COALESCE(SUM(read_count), 0) INTO v_articles_read_this_month
        FROM user_article_reads
        WHERE user_id = p_user_id AND read_month = v_current_month;

        -- If within quota, grant full access
        IF v_articles_read_this_month < COALESCE(v_plan.max_articles_per_month, 2) THEN
            RETURN 'full';
        ELSE
            RETURN 'quota_exceeded';
        END IF;
    END IF;

    -- Free users only get preview
    RETURN 'preview_only';
END;
$$ LANGUAGE plpgsql;

-- Record article read for Basic plan quota tracking
CREATE OR REPLACE FUNCTION record_article_read(
    p_user_id UUID,
    p_article_id UUID
) RETURNS VOID AS $$
DECLARE
    v_current_month DATE;
BEGIN
    v_current_month := DATE_TRUNC('month', CURRENT_DATE);

    INSERT INTO user_article_reads (user_id, article_id, read_month, read_count, first_read_at, last_read_at)
    VALUES (p_user_id, p_article_id, v_current_month, 1, NOW(), NOW())
    ON CONFLICT (user_id, article_id, read_month)
    DO UPDATE SET
        read_count = user_article_reads.read_count + 1,
        last_read_at = NOW();
END;
$$ LANGUAGE plpgsql;
```

---

## 11. Technical Considerations

### 11.1 PDF Processing Stack

| Tool | Purpose | Version |
|------|---------|---------|
| PyMuPDF (fitz) | PDF manipulation, text extraction, rendering | >= 1.23.0 |
| pdf2image | Cover image generation | >= 1.16.0 |
| Pillow | Image processing, thumbnails | >= 10.0.0 |

### 11.2 OCR/NLP Pipeline

| Tool | Purpose | Use Case |
|------|---------|----------|
| spaCy | NLP processing, NER, text classification | Article boundary detection |
| NLTK | Text preprocessing | Keyword extraction |
| Tesseract (optional) | OCR for scanned PDFs | Image-based PDF support |

### 11.3 Storage Architecture (S3)

```
/
├── magazines/
│   └── {year}/
│       └── {magazine_id}/
│           ├── original.pdf
│           ├── cover.jpg (1200x1600, 85% JPEG)
│           ├── cover_thumb.jpg (300x400, 75% JPEG)
│           └── pages/ (optional pre-rendered)
│
├── audio/
│   └── magazines/
│       └── {magazine_id}/
│           └── articles/
│               └── {article_id}/
│                   ├── narration.mp3
│                   └── transcript.vtt
│
├── temp/
│   └── processing/ (auto-cleanup after 24h)
│
└── backups/
    └── {date}/
```

### 11.4 CDN Strategy

| Path Pattern | Cache TTL | Compression | Notes |
|-------------|----------|-------------|-------|
| `/magazines/*.pdf` | 1 year | Auto | Immutable, signed URLs |
| `/magazines/*.jpg` | 1 month | Auto | Versioned URLs |
| `/audio/*` | 1 week | No | Streaming, range requests |
| `/api/*` | No cache | gzip | Dynamic content |

### 11.5 PDF Reader (PDF.js)

```javascript
// Recommended PDF.js configuration
const pdfjsLib = require('pdfjs-dist');

// Set worker
pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

// Viewer configuration
const viewerConfig = {
    container: document.getElementById('viewer-container'),
    pdfUrl: signedPdfUrl,
    page: 1,
    zoom: 'auto',
    enableSearch: true,
    enableAnnotations: false,
    theme: 'light' // light, dark, sepia
};

// Event handlers
viewer.on('pagechange', (pageNum) => {
    // Save reading progress
    localStorage.setItem(`progress_${magazineId}`, pageNum);
    // Update URL
    history.replaceState(null, '', `?page=${pageNum}`);
});
```

### 11.6 Performance Targets

| Metric | Target | Strategy |
|--------|--------|----------|
| LCP | < 2.5s | Preload covers, CDN, optimized images |
| FID | < 100ms | Code splitting, lazy loading |
| CLS | < 0.1 | Fixed dimensions, font-display: swap |
| TTFB | < 600ms | Redis cache, CDN edge |
| Magazine list load | < 500ms | Redis cache, pagination |
| PDF viewer init | < 2s | Progressive loading |
| Media playback | < 1s | CDN edge, pre-buffer |

---

## 12. Implementation Phases

### Phase 1: Foundation (Weeks 1-4)

| Task | Duration | Dependencies |
|------|----------|--------------|
| Project setup (Next.js, Django) | 2 days | None |
| Database schema migration | 2 days | None |
| User authentication (NextAuth) | 3 days | Schema |
| Magazine CRUD API | 4 days | Schema |
| PDF upload service | 3 days | S3 bucket |
| Cover extraction service | 3 days | PyMuPDF |
| Magazine admin UI | 4 days | Magazine API |
| Magazine public listing UI | 3 days | Magazine API |
| Basic search | 2 days | None |

### Phase 2: Article System (Weeks 5-8)

| Task | Duration | Dependencies |
|------|----------|--------------|
| Article schema & API | 3 days | Magazine system |
| OCR/NLP extraction pipeline | 5 days | PDF service |
| Article admin editor | 4 days | Article API |
| Article list UI in magazine | 3 days | Article API |
| PDF.js reader integration | 5 days | PDF service |
| Page navigation & zoom | 2 days | PDF.js |
| Reading progress persistence | 2 days | PDF.js |

### Phase 3: Media Integration (Weeks 9-12)

| Task | Duration | Dependencies |
|------|----------|--------------|
| ArticleMedia schema & API | 2 days | None |
| YouTube validation service | 2 days | YouTube API |
| YouTube embed component | 2 days | None |
| Audio upload service | 3 days | S3 |
| TTS integration | 4 days | TTS API |
| Audio player component | 3 days | None |
| Media admin UI | 3 days | Media API |
| Reader media integration | 3 days | Reader, Media |

### Phase 4: Subscription System (Weeks 13-18)

| Task | Duration | Dependencies |
|------|----------|--------------|
| Plan schema & API | 3 days | None |
| Plan admin CRUD UI | 4 days | Plan API |
| Feature management UI | 3 days | Plan API |
| Access control service | 4 days | Plan, Magazine |
| Stripe integration | 5 days | Stripe account |
| Checkout flow | 3 days | Stripe |
| Subscription management | 3 days | Stripe webhook |
| Paywall UI | 3 days | Access control |
| User dashboard | 4 days | User system |

### Phase 5: SEO & Polish (Weeks 19-22)

| Task | Duration | Dependencies |
|------|----------|--------------|
| Meta tags & structured data | 3 days | All pages |
| Open Graph images | 2 days | Cover extraction |
| Sitemap generation | 2 days | Content |
| hreflang implementation | 2 days | i18n |
| Performance optimization | 4 days | Profiling |
| CDN configuration | 2 days | Cloud provider |
| Mobile optimization | 3 days | Responsive |
| Testing & bug fixes | 4 days | All systems |

### Phase 6: Launch (Weeks 23-24)

| Task | Duration | Dependencies |
|------|----------|--------------|
| Staging deployment | 2 days | None |
| Load testing | 2 days | Staging |
| Security audit | 2 days | None |
| Documentation | 2 days | All systems |
| Production deployment | 2 days | Staging |
| Monitoring setup | 2 days | Production |

---

## Appendix A: Environment Variables

```bash
# Django
DEBUG=False
SECRET_KEY=
ALLOWED_HOSTS=

# Database
DATABASE_URL=postgresql://user:pass@host:5432/db

# Redis
REDIS_URL=redis://localhost:6379/0

# AWS S3
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET_NAME=
AWS_S3_REGION=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PUBLISHABLE_KEY=

# YouTube
YOUTUBE_API_KEY=

# TTS (Google Cloud)
GOOGLE_CLOUD_TTS_KEY=

# Frontend
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_API_URL=
```

## Appendix B: Browser Support

| Browser | Version | Notes |
|---------|---------|-------|
| Chrome | 90+ | Full support |
| Firefox | 88+ | Full support |
| Safari | 14+ | Full support |
| Edge | 90+ | Full support |
| Opera | 76+ | Full support |
| iOS Safari | 14+ | Full support |
| Chrome Android | 90+ | Full support |

## Appendix C: Glossary

| Term | Definition |
|------|------------|
| Magazine | A periodical publication uploaded as a PDF containing multiple articles |
| Article | A single piece of content within a magazine, mapped to page ranges |
| Media | YouTube videos or audio files attached to articles |
| Plan | A subscription tier with features and pricing |
| Access Level | User's permission level for content (full/preview_only/none) |
| Signed URL | Time-limited URL for accessing private S3 files |
| TTS | Text-to-Speech - automatic audio generation from text |
| OCR | Optical Character Recognition - text extraction from images |
| NLP | Natural Language Processing - computational analysis of text |

---

*Document Version: 1.0 | Last Updated: 2026-04-10*
