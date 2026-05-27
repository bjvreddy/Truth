'use client'

import { ReactNode } from 'react'
import Head from 'next/head'
import Link from 'next/link'

interface SEOProps {
  title?: string
  description?: string
  keywords?: string[]
  canonical?: string
  ogImage?: string
  ogType?: 'website' | 'article'
  publishedTime?: string
  author?: string
  noIndex?: boolean
  children?: ReactNode
}

// Default values
const SITE_NAME = 'Truth Magazine'
const DEFAULT_DESCRIPTION = 'Premium multilingual magazine platform featuring Telugu, English, and Hindi content.'
const DEFAULT_OG_IMAGE = '/og-image.png'

export default function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  keywords = [],
  canonical,
  ogImage = DEFAULT_OG_IMAGE,
  ogType = 'website',
  publishedTime,
  author,
  noIndex = false,
  children
}: SEOProps) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME
  const pageUrl = canonical || (typeof window !== 'undefined' ? window.location.href : '')

  return (
    <Head>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      {keywords.length > 0 && (
        <meta name="keywords" content={keywords.join(', ')} />
      )}
      <meta name="author" content={SITE_NAME} />
      <meta name="robots" content={noIndex ? 'noindex, nofollow' : 'index, follow'} />
      <meta name="language" content="Telugu" />
      <meta name="generator" content={SITE_NAME} />

      {/* Canonical URL */}
      {canonical && <link rel="canonical" href={canonical} />}

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="te_IN" />
      <meta property="og:locale:alternate" content="en_US" />
      <meta property="og:locale:alternate" content="hi_IN" />

      {/* Article specific */}
      {ogType === 'article' && publishedTime && (
        <meta property="article:published_time" content={publishedTime} />
      )}
      {ogType === 'article' && author && (
        <meta property="article:author" content={author} />
      )}

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={ogImage} />

      {/* Viewport */}
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="theme-color" content="#1a1a2e" />

      {/* Hreflang for multilingual */}
      <link rel="alternate" hrefLang="te" href={pageUrl.replace('/en/', '/te/').replace('/hi/', '/te/')} />
      <link rel="alternate" hrefLang="en" href={pageUrl.replace('/te/', '/en/').replace('/hi/', '/en/')} />
      <link rel="alternate" hrefLang="hi" href={pageUrl.replace('/te/', '/hi/').replace('/en/', '/hi/')} />
      <link rel="alternate" hrefLang="x-default" href={pageUrl.replace(/\/(te|en|hi)\//, '/')} />

      {/* JSON-LD Structured Data */}
      {children}

      {/* Favicon */}
      <link rel="icon" href="/favicon.ico" />
    </Head>
  )
}

// JSON-LD Components
export function WebsiteSchema() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://truth.example.com',
    description: DEFAULT_DESCRIPTION,
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      logo: {
        '@type': 'ImageObject',
        url: `${process.env.NEXT_PUBLIC_SITE_URL || 'https://truth.example.com'}/logo.png`
      }
    },
    inLanguage: ['te', 'en', 'hi']
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}

export function ArticleSchema({ title, excerpt, author, datePublished, image, pages }: {
  title: string
  excerpt?: string
  author?: string
  datePublished?: string
  image?: string
  pages?: { start: number; end: number }
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    author: author ? { '@type': 'Person', name: author } : undefined,
    datePublished,
    image,
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME
    },
    pagination: pages ? `${pages.start}-${pages.end}` : undefined
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}

export function BreadcrumbSchema({ items }: {
  items: Array<{ name: string; url: string }>
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
