"""
YouTube Validation Service
Validates YouTube video IDs and fetches metadata using oEmbed.
"""

import re
import json
import urllib.request
import urllib.error
from typing import Optional, Tuple
from dataclasses import dataclass


@dataclass
class YouTubeValidationResult:
    """Result of YouTube video validation."""
    is_valid: bool
    video_id: Optional[str] = None
    title: Optional[str] = None
    thumbnail_url: Optional[str] = None
    embeddable: bool = True
    error: Optional[str] = None


class YouTubeValidationService:
    """Service for validating YouTube videos."""

    # Regex pattern for YouTube video IDs
    VIDEO_ID_PATTERN = re.compile(
        r'^(?:(?:https?://)?(?:www\.)?(?:youtube\.com|youtu\.be)/(?:watch\?v=)?|)([a-zA-Z0-9_-]{11})'
    )

    # Max thumbnail size
    MAX_THUMBNAIL_SIZE = (1200, 900)

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key

    def extract_video_id(self, url_or_id: str) -> Optional[str]:
        """Extract YouTube video ID from URL or plain ID."""
        # Already just an ID
        if re.match(r'^[a-zA-Z0-9_-]{11}$', url_or_id):
            return url_or_id

        # Extract from URL
        match = self.VIDEO_ID_PATTERN.match(url_or_id)
        if match:
            return match.group(1)

        return None

    def validate_video_id(self, video_id: str) -> YouTubeValidationResult:
        """
        Validate a YouTube video ID and fetch basic metadata.
        """
        if not video_id or len(video_id) != 11:
            return YouTubeValidationResult(
                is_valid=False,
                error="Invalid YouTube video ID format"
            )

        try:
            # Use oEmbed API (no API key required)
            oembed_url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={video_id}&format=json"

            with urllib.request.urlopen(oembed_url, timeout=10) as response:
                data = json.loads(response.read().decode('utf-8'))

                return YouTubeValidationResult(
                    is_valid=True,
                    video_id=video_id,
                    title=data.get('title'),
                    thumbnail_url=f"https://img.youtube.com/vi/{video_id}/maxresdefault.jpg",
                    embeddable=True,
                )

        except urllib.error.HTTPError as e:
            if e.code == 404:
                return YouTubeValidationResult(
                    is_valid=False,
                    error="Video not found"
                )
            return YouTubeValidationResult(
                is_valid=False,
                error=f"HTTP error: {e.code}"
            )
        except Exception as e:
            return YouTubeValidationResult(
                is_valid=False,
                error=str(e)
            )

    def validate_url(self, url: str) -> YouTubeValidationResult:
        """
        Validate a YouTube URL and return metadata.
        """
        video_id = self.extract_video_id(url)

        if not video_id:
            return YouTubeValidationResult(
                is_valid=False,
                error="Could not extract video ID from URL"
            )

        return self.validate_video_id(video_id)

    def get_embed_url(self, video_id: str, autoplay: bool = False) -> str:
        """Get YouTube embed URL for a video."""
        autoplay_param = "1" if autoplay else "0"
        return f"https://www.youtube.com/embed/{video_id}?autoplay={autoplay_param}"

    def get_thumbnail_url(self, video_id: str, quality: str = "maxres") -> str:
        """
        Get thumbnail URL for a video.
        Quality options: maxres, high, medium, default
        """
        quality_map = {
            "maxres": "maxresdefault",
            "high": "hqdefault",
            "medium": "mqdefault",
            "default": "default",
        }
        quality_suffix = quality_map.get(quality, "maxresdefault")
        return f"https://img.youtube.com/vi/{video_id}/{quality_suffix}.jpg"

    def get_oembed_data(self, video_id: str) -> dict:
        """Get full oEmbed data for a video."""
        try:
            oembed_url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={video_id}&format=json"

            with urllib.request.urlopen(oembed_url, timeout=10) as response:
                return json.loads(response.read().decode('utf-8'))
        except Exception:
            return {}


# Singleton instance
_youtube_service = None

def get_youtube_service(api_key: Optional[str] = None) -> YouTubeValidationService:
    """Get or create the YouTube service singleton."""
    global _youtube_service
    if _youtube_service is None:
        _youtube_service = YouTubeValidationService(api_key)
    return _youtube_service


def validate_youtube_url(url: str) -> YouTubeValidationResult:
    """Convenience function to validate a YouTube URL."""
    service = get_youtube_service()
    return service.validate_url(url)


def validate_youtube_video_id(video_id: str) -> YouTubeValidationResult:
    """Convenience function to validate a YouTube video ID."""
    service = get_youtube_service()
    return service.validate_video_id(video_id)


def extract_video_id(url_or_id: str) -> Optional[str]:
    """Convenience function to extract video ID from URL or ID."""
    service = get_youtube_service()
    return service.extract_video_id(url_or_id)
