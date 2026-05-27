"""
SEO Service
robots.txt and sitemap generation.
"""

import os
from datetime import datetime
from typing import List, Optional
from django.conf import settings
from django.urls import reverse
from magazines.models import Magazine, MagazineArticle, Category
from subscriptions.models import SubscriptionPlan


class RobotsTxtService:
    """Service for generating robots.txt content."""

    @staticmethod
    def generate() -> str:
        """Generate robots.txt content."""
        domain = getattr(settings, 'SITE_DOMAIN', 'https://truth.example.com')

        lines = [
            "User-agent: *",
            "Allow: /",
            "",
            "# Admin areas",
            "Disallow: /admin/",
            "Disallow: /api/",
            "Disallow: /accounts/",
            "",
            "# Checkout and payment",
            "Disallow: /checkout/",
            "Disallow: /payment-*",
            "",
            "# User specific",
            "Disallow: /account/",
            "",
            "# Preview content",
            "Disallow: /preview/",
            "",
            "# Crawl delay",
            "Crawl-delay: 1",
            "",
            f"Sitemap: {domain}/sitemap.xml",
        ]

        return "\n".join(lines)


class SitemapService:
    """Service for generating sitemap XML."""

    def __init__(self, domain: str = None):
        self.domain = domain or getattr(settings, 'SITE_DOMAIN', 'https://truth.example.com')

    def generate_main_sitemap(self) -> str:
        """Generate main sitemap index."""
        languages = ['en', 'te', 'hi']
        urls = [
            self._url_entry(f"{self.domain}/", priority="1.0", changefreq="daily"),
        ]

        for lang in languages:
            urls.append(self._url_entry(
                f"{self.domain}/{lang}/",
                priority="1.0",
                changefreq="daily"
            ))

        return self._wrap_sitemap(urls)

    def generate_magazine_sitemap(self, language: str = "en") -> str:
        """Generate magazine listing sitemap."""
        magazines = Magazine.objects.filter(
            status="published"
        ).select_related('category').order_by('-published_at')[:1000]

        urls = []
        for magazine in magazines:
            slug = magazine.slug
            url = f"{self.domain}/{language}/magazines/{slug}/"

            urls.append(self._url_entry(
                url,
                lastmod=magazine.updated_at.isoformat() if magazine.updated_at else None,
                priority="0.8",
                changefreq="weekly",
                languages=[('en', url), ('te', f"{self.domain}/te/magazines/{slug}/")]
            ))

        return self._wrap_sitemap(urls)

    def generate_article_sitemap(self, language: str = "en") -> str:
        """Generate article sitemap."""
        articles = MagazineArticle.objects.filter(
            magazine__status="published"
        ).select_related('magazine').order_by('-updated_at')[:5000]

        urls = []
        for article in articles:
            magazine_slug = article.magazine.slug
            url = f"{self.domain}/{language}/magazines/{magazine_slug}/articles/{article.id}/"

            urls.append(self._url_entry(
                url,
                lastmod=article.updated_at.isoformat() if article.updated_at else None,
                priority="0.6",
                changefreq="monthly"
            ))

        return self._wrap_sitemap(urls)

    def generate_static_sitemap(self) -> str:
        """Generate sitemap for static pages."""
        pages = [
            (f"{self.domain}/plans/", "0.9", "monthly"),
            (f"{self.domain}/about/", "0.5", "monthly"),
            (f"{self.domain}/contact/", "0.5", "monthly"),
        ]

        urls = []
        for url, priority, changefreq in pages:
            urls.append(self._url_entry(url, priority=priority, changefreq=changefreq))

        return self._wrap_sitemap(urls)

    def _url_entry(self, loc: str, lastmod: str = None,
                   priority: str = "0.5", changefreq: str = "weekly",
                   languages: list = None) -> str:
        """Generate a single URL entry for sitemap."""
        entry = [f"<loc>{loc}</loc>"]

        if lastmod:
            entry.append(f"<lastmod>{lastmod}</lastmod>")

        entry.append(f"<changefreq>{changefreq}</changefreq>")
        entry.append(f"<priority>{priority}</priority>")

        if languages:
            for lang, href in languages:
                entry.append(f'<xhtml:link rel="alternate" hreflang="{lang}" href="{href}"/>')

        return "<url>\n  " + "\n  ".join(entry) + "\n</url>"

    def _wrap_sitemap(self, urls: List[str]) -> str:
        """Wrap URL list in sitemap XML tags."""
        return """<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
""" + "\n".join(urls) + """
</urlset>"""


# Django views for SEO

def robots_txt_view(request):
    """View for robots.txt."""
    from django.http import HttpResponse
    content = RobotsTxtService.generate()
    return HttpResponse(content, content_type="text/plain")


def sitemap_view(request, sitemap_type: str = "main"):
    """View for sitemaps."""
    from django.http import HttpResponse

    service = SitemapService()

    if sitemap_type == "magazines":
        content = service.generate_magazine_sitemap()
    elif sitemap_type == "articles":
        content = service.generate_article_sitemap()
    elif sitemap_type == "static":
        content = service.generate_static_sitemap()
    else:
        content = service.generate_main_sitemap()

    return HttpResponse(content, content_type="application/xml")
