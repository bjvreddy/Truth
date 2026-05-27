"""
Redis Caching Service
Provides caching functionality for magazine data.
"""

import hashlib
import json
from typing import Optional, Any, Callable
from django.core.cache import cache
from django.conf import settings


class CacheService:
    """Service for caching operations."""

    # Cache key prefixes
    MAGAZINE_PREFIX = "magazine"
    ARTICLE_PREFIX = "article"
    CATEGORY_PREFIX = "category"
    PLAN_PREFIX = "plan"
    GENERIC_PREFIX = "cache"

    # Default timeouts (in seconds)
    DEFAULT_TIMEOUT = 300  # 5 minutes
    SHORT_TIMEOUT = 60  # 1 minute
    LONG_TIMEOUT = 3600  # 1 hour

    def __init__(self):
        self.cache = cache

    def _make_key(self, prefix: str, identifier: str) -> str:
        """Create a cache key."""
        return f"{prefix}:{identifier}"

    def get(self, key: str, default: Any = None) -> Any:
        """Get value from cache."""
        value = self.cache.get(key)
        return value if value is not None else default

    def set(self, key: str, value: Any, timeout: int = None) -> None:
        """Set value in cache."""
        timeout = timeout or self.DEFAULT_TIMEOUT
        self.cache.set(key, value, timeout)

    def delete(self, key: str) -> None:
        """Delete value from cache."""
        self.cache.delete(key)

    def get_or_set(self, key: str, default: Callable, timeout: int = None) -> Any:
        """Get from cache or set using default function."""
        value = self.get(key)
        if value is None:
            value = default() if callable(default) else default
            if value is not None:
                self.set(key, value, timeout)
        return value

    # Magazine-specific methods
    def get_magazine(self, slug: str) -> Optional[dict]:
        """Get magazine from cache."""
        return self.get(self._make_key(self.MAGAZINE_PREFIX, slug))

    def set_magazine(self, slug: str, data: dict, timeout: int = None) -> None:
        """Cache magazine data."""
        self.set(self._make_key(self.MAGAZINE_PREFIX, slug), data, timeout)

    def invalidate_magazine(self, slug: str) -> None:
        """Invalidate magazine cache."""
        self.delete(self._make_key(self.MAGAZINE_PREFIX, slug))

    # Article-specific methods
    def get_article(self, article_id: str) -> Optional[dict]:
        """Get article from cache."""
        return self.get(self._make_key(self.ARTICLE_PREFIX, article_id))

    def set_article(self, article_id: str, data: dict, timeout: int = None) -> None:
        """Cache article data."""
        self.set(self._make_key(self.ARTICLE_PREFIX, article_id), data, timeout)

    def invalidate_article(self, article_id: str) -> None:
        """Invalidate article cache."""
        self.delete(self._make_key(self.ARTICLE_PREFIX, article_id))

    # Category methods
    def get_categories(self) -> Optional[list]:
        """Get categories list from cache."""
        return self.get(self._make_key(self.CATEGORY_PREFIX, "all"))

    def set_categories(self, data: list, timeout: int = None) -> None:
        """Cache categories list."""
        self.set(self._make_key(self.CATEGORY_PREFIX, "all"), data, timeout)

    def invalidate_categories(self) -> None:
        """Invalidate categories cache."""
        self.delete(self._make_key(self.CATEGORY_PREFIX, "all"))

    # Plan methods
    def get_plans(self) -> Optional[list]:
        """Get subscription plans from cache."""
        return self.get(self._make_key(self.PLAN_PREFIX, "all"))

    def set_plans(self, data: list, timeout: int = None) -> None:
        """Cache subscription plans."""
        self.set(self._make_key(self.PLAN_PREFIX, "all"), data, timeout)

    def invalidate_plans(self) -> None:
        """Invalidate plans cache."""
        self.delete(self._make_key(self.PLAN_PREFIX, "all"))

    # Generic methods
    def cached(self, prefix: str, identifier: str, default: Callable, timeout: int = None) -> Any:
        """Generic cached getter."""
        key = self._make_key(prefix, identifier)
        return self.get_or_set(key, default, timeout)

    def invalidate_pattern(self, pattern: str) -> None:
        """Invalidate all keys matching a pattern."""
        # Note: This requires Redis backend for pattern matching
        # Fallback: manually track and invalidate
        pass


# Singleton instance
_cache_service = None

def get_cache_service() -> CacheService:
    """Get or create the cache service singleton."""
    global _cache_service
    if _cache_service is None:
        _cache_service = CacheService()
    return _cache_service


# Decorator for caching
def cached(timeout: int = 300, prefix: str = None, key_func: Callable = None):
    """
    Decorator for caching function results.

    Usage:
        @cached(timeout=600, prefix="user", key_func=lambda user: user.id)
        def get_user_data(user):
            return expensive_calculation(user)
    """
    def decorator(func):
        def wrapper(*args, **kwargs):
            service = get_cache_service()

            # Build cache key
            if key_func:
                cache_key = key_func(*args, **kwargs)
            else:
                cache_key = hashlib.md5(str(args).encode()).hexdigest()

            prefix_str = prefix or func.__module__
            key = service._make_key(prefix_str, str(cache_key))

            # Try cache first
            result = service.get(key)
            if result is not None:
                return result

            # Compute and cache
            result = func(*args, **kwargs)
            if result is not None:
                service.set(key, result, timeout)

            return result
        return wrapper
    return decorator


# View caching middleware
class CacheMiddleware:
    """Simple cache middleware for views."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Skip caching for authenticated users
        if request.user and request.user.is_authenticated:
            return self.get_response(request)

        # Check cache
        cache_key = f"view:{request.path}"
        service = get_cache_service()
        cached_response = service.get(cache_key)

        if cached_response:
            return cached_response

        # Process request
        response = self.get_response(request)

        # Cache successful responses
        if response.status_code == 200:
            service.set(cache_key, response, timeout=300)

        return response
