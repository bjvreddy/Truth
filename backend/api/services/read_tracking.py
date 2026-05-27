"""
Read Tracking Service
Tracks user article reads for quota enforcement and analytics.
"""

import uuid
from datetime import datetime
from django.contrib.auth.models import User
from django.utils import timezone
from django.db.models import Count, Sum
from django.core.cache import cache
from magazines.models import Magazine, MagazineArticle
from subscriptions.models import UserSubscription


class ReadTrackingService:
    """Service for tracking article reads."""

    CACHE_PREFIX = "read_tracking"
    CACHE_TIMEOUT = 3600  # 1 hour

    def __init__(self, user: User):
        self.user = user

    def record_read(self, article: MagazineArticle) -> dict:
        """
        Record that a user read an article.
        Updates subscription quota if applicable.
        """
        now = timezone.now()
        today = now.date()

        # Check and update subscription quota
        subscription = self._get_active_subscription()
        if subscription:
            self._update_quota_if_needed(subscription, now)

            # Increment read count
            subscription.articles_read_this_month += 1
            subscription.save(update_fields=['articles_read_this_month'])

            remaining = self.get_remaining_quota()
        else:
            remaining = None

        # Record in cache for quick access
        self._record_read_in_cache(article.id, article.magazine_id)

        return {
            "article_id": str(article.id),
            "read_at": now.isoformat(),
            "remaining_quota": remaining,
        }

    def _get_active_subscription(self) -> UserSubscription:
        """Get user's active subscription."""
        try:
            return UserSubscription.objects.select_related('plan').get(
                user=self.user,
                status="active"
            )
        except UserSubscription.DoesNotExist:
            return None

    def _update_quota_if_needed(self, subscription: UserSubscription, now: datetime) -> None:
        """Reset monthly quota if needed."""
        if subscription.reset_usage_at is None:
            # First usage, set reset date
            from dateutil.relativedelta import relativedelta
            subscription.reset_usage_at = now + relativedelta(months=1)
            subscription.articles_read_this_month = 0
            subscription.save(update_fields=['reset_usage_at', 'articles_read_this_month'])
        elif subscription.reset_usage_at <= now:
            # Month has passed, reset quota
            from dateutil.relativedelta import relativedelta
            subscription.reset_usage_at = now + relativedelta(months=1)
            subscription.articles_read_this_month = 0
            subscription.save(update_fields=['reset_usage_at', 'articles_read_this_month'])

    def _record_read_in_cache(self, article_id: uuid.UUID, magazine_id: uuid.UUID) -> None:
        """Record read in cache for quick checking."""
        cache_key = f"{self.CACHE_PREFIX}:{self.user.id}:articles"
        cache_data = cache.get(cache_key, [])

        article_entry = {"id": str(article_id), "magazine": str(magazine_id)}
        if article_entry not in cache_data:
            cache_data.append(article_entry)

        cache.set(cache_key, cache_data, timeout=self.CACHE_TIMEOUT)

    def has_read_article(self, article_id: uuid.UUID) -> bool:
        """Check if user has already read an article."""
        cache_key = f"{self.CACHE_PREFIX}:{self.user.id}:articles"
        cache_data = cache.get(cache_key, [])
        return any(a["id"] == str(article_id) for a in cache_data)

    def get_recently_read(self, limit: int = 10) -> list:
        """Get list of recently read articles."""
        cache_key = f"{self.CACHE_PREFIX}:{self.user.id}:articles"
        cache_data = cache.get(cache_key, [])
        return cache_data[:limit]

    def get_remaining_quota(self) -> int:
        """Get remaining article reads for current month."""
        subscription = self._get_active_subscription()
        if not subscription:
            return 0

        max_articles = subscription.plan.max_articles_per_month
        if max_articles is None:
            return -1  # Unlimited

        return max(0, max_articles - subscription.articles_read_this_month)

    def get_reading_stats(self) -> dict:
        """Get reading statistics for user."""
        subscription = self._get_active_subscription()

        if not subscription:
            return {
                "total_read": 0,
                "this_month": 0,
                "limit": 0,
                "remaining": 0,
                "unlimited": False,
            }

        max_articles = subscription.plan.max_articles_per_month
        unlimited = max_articles is None
        remaining = -1 if unlimited else max(0, max_articles - subscription.articles_read_this_month)

        return {
            "total_read": self._get_total_read_count(),
            "this_month": subscription.articles_read_this_month,
            "limit": max_articles or 0,
            "remaining": remaining,
            "unlimited": unlimited,
            "quota_resets_at": subscription.reset_usage_at.isoformat() if subscription.reset_usage_at else None,
        }

    def _get_total_read_count(self) -> int:
        """Get total articles read by user (from all subscriptions)."""
        cache_key = f"{self.CACHE_PREFIX}:{self.user.id}:articles"
        cache_data = cache.get(cache_key, [])
        return len(cache_data)


# Django signals would typically handle this, but we provide a service function
def record_article_read(user: User, article: MagazineArticle) -> dict:
    """Convenience function to record an article read."""
    if not user.is_authenticated:
        return {"error": "User not authenticated"}

    service = ReadTrackingService(user)
    return service.record_read(article)


def check_reading_quota(user: User) -> dict:
    """Check user's reading quota status."""
    if not user.is_authenticated:
        return {"error": "User not authenticated", "has_quota": False}

    service = ReadTrackingService(user)
    stats = service.get_reading_stats()
    stats["has_quota"] = stats["remaining"] > 0 or stats["unlimited"]
    return stats


def get_reading_history(user: User, limit: int = 20) -> list:
    """Get user's reading history."""
    if not user.is_authenticated:
        return []

    service = ReadTrackingService(user)
    return service.get_recently_read(limit)
