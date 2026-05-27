"""
PDF Article Extraction Service
Uses PyMuPDF for text extraction and basic NLP for article boundary detection.
"""

import re
import uuid
from dataclasses import dataclass
from typing import List, Optional, Tuple
import fitz  # PyMuPDF


@dataclass
class ArticleCandidate:
    """Represents a detected article boundary."""
    title: str
    page_start: int
    page_end: int
    text: str
    author: Optional[str] = None
    confidence: float = 0.5


class PDFExtractor:
    """Extract articles from PDF magazines."""

    # Common patterns for article titles - updated for Unicode/Multilingual support
    TITLE_PATTERNS = [
        r'^([\u0C00-\u0C7F\w\s]{5,100})$',  # Telugu or word chars (longer titles)
        r'^\d+\.\s+([^\n]+)',               # Numbered article: "1. Title"
        r'^([^\d\n][^\n]{10,120})',         # General title (avoid too short)
    ]

    # Patterns for author detection - updated for Unicode
    AUTHOR_PATTERNS = [
        r'(?:By|రచన|ద్వారా|लेखक)[:\s]+([\u0C00-\u0C7F\w\s]+)', # English, Telugu, Hindi keywords
        r'By:\s+([^\n]+)',
        r'Author:\s+([^\n]+)',
    ]

    def __init__(self, pdf_path: str):
        self.pdf_path = pdf_path
        self.doc = None

    def __enter__(self):
        self.doc = fitz.open(self.pdf_path)
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.doc:
            self.doc.close()

    def extract_page_text(self, page_num: int) -> str:
        """Extract text from a specific page."""
        if self.doc and 0 <= page_num < self.doc.page_count:
            return self.doc[page_num].get_text()
        return ""

    def extract_all_text(self) -> List[Tuple[int, str]]:
        """Extract text from all pages with page numbers."""
        pages = []
        if self.doc:
            for i in range(self.doc.page_count):
                text = self.doc[i].get_text()
                pages.append((i + 1, text))  # 1-indexed pages
        return pages

    def detect_article_boundaries(self) -> List[ArticleCandidate]:
        """
        Detect article boundaries based on text patterns.
        Returns list of ArticleCandidate objects.
        """
        pages = self.extract_all_text()
        articles = []
        current_article: Optional[ArticleCandidate] = None

        for page_num, text in pages:
            lines = text.split('\n')

            for i, line in enumerate(lines):
                line = line.strip()
                if not line:
                    continue

                # Check if line looks like an article title
                is_title = False
                for pattern in self.TITLE_PATTERNS:
                    if re.match(pattern, line):
                        is_title = True
                        break

                if is_title and len(line) > 5:
                    # Save previous article if exists
                    if current_article:
                        current_article.page_end = page_num
                        articles.append(current_article)

                    # Start new article
                    author = self._detect_author(line)
                    current_article = ArticleCandidate(
                        title=line,
                        page_start=page_num,
                        page_end=page_num,
                        text=line,
                        author=author,
                        confidence=self._calculate_confidence(line)
                    )
                elif current_article:
                    # Append text to current article
                    current_article.text += f"\n{line}"

        # Save last article
        if current_article:
            current_article.page_end = pages[-1][0] if pages else page_num
            articles.append(current_article)

        return articles

    def _detect_author(self, text: str) -> Optional[str]:
        """Detect author name from text."""
        for pattern in self.AUTHOR_PATTERNS:
            match = re.search(pattern, text)
            if match:
                return match.group(1)
        return None

    def _calculate_confidence(self, title: str) -> float:
        """Calculate confidence score for title detection."""
        confidence = 0.5

        # Longer titles are more likely to be real titles
        if len(title) > 20:
            confidence += 0.2

        # All caps suggests it's a title
        if title.isupper():
            confidence += 0.2

        # Contains specific patterns
        if re.match(r'^\d+\.', title):
            confidence += 0.3

        return min(confidence, 1.0)

    def extract_cover_image(self, output_path: str, size: Tuple[int, int] = (1200, 1600)) -> Optional[str]:
        """Extract high-resolution cover image from first page."""
        if not self.doc or self.doc.page_count == 0:
            return None

        page = self.doc[0]
        mat = fitz.Matrix(size[0] / page.rect.width, size[1] / page.rect.height)
        pix = page.get_pixmap(matrix=mat)

        try:
            pix.save(output_path)
            return output_path
        except Exception:
            return None

    def extract_thumbnail(self, output_path: str, size: Tuple[int, int] = (300, 400)) -> Optional[str]:
        """Extract thumbnail image."""
        return self.extract_cover_image(output_path, size)

    def get_metadata(self) -> dict:
        """Get PDF metadata."""
        if not self.doc:
            return {}

        meta = self.doc.metadata
        return {
            "page_count": self.doc.page_count,
            "title": meta.get("title", ""),
            "author": meta.get("author", ""),
            "subject": meta.get("subject", ""),
            "creator": meta.get("creator", ""),
            "producer": meta.get("producer", ""),
            "creation_date": meta.get("creationDate", ""),
        }


def extract_articles_from_pdf(pdf_path: str, magazine_id: uuid.UUID) -> List[dict]:
    """
    Main function to extract articles from a PDF file.
    Returns list of article dictionaries ready for model creation.
    """
    articles_data = []

    with PDFExtractor(pdf_path) as extractor:
        candidates = extractor.detect_article_boundaries()
        meta = extractor.get_metadata()

        for i, candidate in enumerate(candidates, start=1):
            articles_data.append({
                "magazine_id": magazine_id,
                "article_number": i,
                "page_start": candidate.page_start,
                "page_end": candidate.page_end,
                "title": {"en": candidate.title, "te": "", "hi": ""},
                "author": candidate.author,
                "excerpt": {"en": candidate.text[:200] if candidate.text else ""},
                "content_text": {"en": candidate.text},
                "read_time_minutes": max(1, len(candidate.text) // 500),
                "is_premium": False,
                "sort_order": i,
            })

    return articles_data
