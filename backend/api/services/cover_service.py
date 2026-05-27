"""
Cover Image Generation Service
Extracts and generates cover images from PDFs.
"""

import io
import os
from typing import Tuple, Optional
import fitz  # PyMuPDF
from django.conf import settings


class CoverImageService:
    """Service for generating cover images from PDFs."""

    # Default sizes
    COVER_SIZE = (1200, 1600)
    THUMBNAIL_SIZE = (300, 400)

    def __init__(self, pdf_path: str):
        self.pdf_path = pdf_path
        self.doc = None

    def __enter__(self):
        self.doc = fitz.open(self.pdf_path)
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if self.doc:
            self.doc.close()

    def extract_cover_image(self, size: Tuple[int, int] = None) -> Optional[bytes]:
        """
        Extract cover image from first page.
        Returns PNG bytes.
        """
        if not self.doc or self.doc.page_count == 0:
            return None

        size = size or self.COVER_SIZE
        page = self.doc[0]

        # Calculate matrix for desired size
        mat = fitz.Matrix(
            size[0] / page.rect.width,
            size[1] / page.rect.height
        )

        # Render page to image
        pix = page.get_pixmap(matrix=mat, alpha=False)

        return pix.tobytes("png")

    def extract_thumbnail(self, size: Tuple[int, int] = None) -> Optional[bytes]:
        """Extract smaller thumbnail version."""
        size = size or self.THUMBNAIL_SIZE
        return self.extract_cover_image(size)

    def save_cover(self, output_path: str, size: Tuple[int, int] = None) -> bool:
        """Save cover image to file."""
        image_bytes = self.extract_cover_image(size)
        if not image_bytes:
            return False

        try:
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            with open(output_path, 'wb') as f:
                f.write(image_bytes)
            return True
        except Exception:
            return False

    def save_thumbnail(self, output_path: str, size: Tuple[int, int] = None) -> bool:
        """Save thumbnail to file."""
        image_bytes = self.extract_thumbnail(size)
        if not image_bytes:
            return False

        try:
            os.makedirs(os.path.dirname(output_path), exist_ok=True)
            with open(output_path, 'wb') as f:
                f.write(image_bytes)
            return True
        except Exception:
            return False

    def get_page_image(self, page_num: int, size: Tuple[int, int]) -> Optional[bytes]:
        """Get image of a specific page at given size."""
        if not self.doc or page_num < 0 or page_num >= self.doc.page_count:
            return None

        page = self.doc[page_num]
        mat = fitz.Matrix(
            size[0] / page.rect.width,
            size[1] / page.rect.height
        )

        pix = page.get_pixmap(matrix=mat, alpha=False)
        return pix.tobytes("png")


def extract_cover_from_bytes(pdf_bytes: bytes, size: Tuple[int, int] = (1200, 1600)) -> Optional[bytes]:
    """
    Extract cover image from PDF bytes.
    Returns PNG bytes.
    """
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")

    if doc.page_count == 0:
        doc.close()
        return None

    page = doc[0]
    mat = fitz.Matrix(
        size[0] / page.rect.width,
        size[1] / page.rect.height
    )

    pix = page.get_pixmap(matrix=mat, alpha=False)
    doc.close()

    return pix.tobytes("png")


def extract_thumbnail_from_bytes(pdf_bytes: bytes, size: Tuple[int, int] = (300, 400)) -> Optional[bytes]:
    """Extract thumbnail from PDF bytes."""
    return extract_cover_from_bytes(pdf_bytes, size)


def generate_cover_images(pdf_path: str, output_dir: str, prefix: str = "") -> dict:
    """
    Generate both cover and thumbnail images.
    Returns dict with paths.
    """
    result = {
        "cover_path": None,
        "thumbnail_path": None,
        "cover_bytes": None,
        "thumbnail_bytes": None,
    }

    try:
        with CoverImageService(pdf_path) as service:
            # Generate cover
            result["cover_bytes"] = service.extract_cover_image()
            if result["cover_bytes"]:
                cover_path = os.path.join(output_dir, f"{prefix}cover.png")
                os.makedirs(output_dir, exist_ok=True)
                with open(cover_path, 'wb') as f:
                    f.write(result["cover_bytes"])
                result["cover_path"] = cover_path

            # Generate thumbnail
            result["thumbnail_bytes"] = service.extract_thumbnail()
            if result["thumbnail_bytes"]:
                thumb_path = os.path.join(output_dir, f"{prefix}thumbnail.png")
                with open(thumb_path, 'wb') as f:
                    f.write(result["thumbnail_bytes"])
                result["thumbnail_path"] = thumb_path

    except Exception as e:
        pass

    return result
