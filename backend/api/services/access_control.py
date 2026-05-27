"""
Access Control Service
Handles tier-based content gating and quota tracking.
"""

from typing import Optional
from django.contrib.auth.models import User
from django.utils import timezone
from magazines.models import Magazine, MagazineArticle
from subscriptions.models import (
    SubscriptionPlan, UserSubscription,
    PlanMagazineAccess, PlanArticleAccess, QuotaSettings
)
from users.models import DeviceQuota


class AccessLevel:
    """Access level constants."""
    FULL = "full"
    PREVIEW_ONLY = "preview_only"
    NONE = "none"


class AccessControlService:
    """Service for checking and managing content access."""

    def __init__(self, user: Optional[User] = None, device_id: Optional[str] = None):
        self.user = user
        self.device_id = device_id
        self._subscription = None
        self._plan = None

    @property
    def subscription(self) -> Optional[UserSubscription]:
        """Get user's active subscription lazily."""
        if self._subscription is None and self.user and self.user.is_authenticated:
            try:
                self._subscription = UserSubscription.objects.filter(
                    user=self.user,
                    status="active"
                ).select_related('plan').first()
            except UserSubscription.DoesNotExist:
                self._subscription = None
        return self._subscription

    @property
    def plan(self) -> Optional[SubscriptionPlan]:
        """Get user's current plan."""
        if self._plan is None and self.subscription:
            self._plan = self.subscription.plan
        return self._plan

    @property
    def is_authenticated(self) -> bool:
        """Check if user is authenticated."""
        return self.user and self.user.is_authenticated

    def can_read_magazine(self, magazine: Magazine) -> bool:
        """
        Check if user can access a magazine.
        Returns (has_access, access_level, preview_pages).
        """
        # Public magazines are accessible to all
        if not magazine.is_premium:
            return True, AccessLevel.FULL, 0

        # Unauthenticated users (or authenticated without active subscription)
        if not self.is_authenticated or not self.subscription:
            settings = QuotaSettings.get_settings()
            if self.device_id:
                quota, _ = DeviceQuota.objects.get_or_create(device_id=self.device_id)
                if quota.magazines_read < settings.free_magazines:
                    # Still within free tier limit, let them read
                    return True, AccessLevel.FULL, 0
                
            # If no device_id or quota exceeded
            return False, AccessLevel.NONE, 0

        # Check for specific magazine access override
        if self.plan:
            try:
                access = PlanMagazineAccess.objects.get(
                    plan=self.plan,
                    magazine=magazine
                )
                if access.access_level == AccessLevel.NONE:
                    return False, AccessLevel.NONE, 0
                elif access.access_level == AccessLevel.PREVIEW_ONLY:
                    return True, AccessLevel.PREVIEW_ONLY, access.preview_page_count
                else:
                    return True, AccessLevel.FULL, 0
            except PlanMagazineAccess.DoesNotExist:
                pass

        # Fall back to plan tier check
        if self.plan:
            return self.plan.tier_level >= 1, AccessLevel.FULL, 0

        return False, AccessLevel.NONE, 0

    def can_read_article(self, article: MagazineArticle) -> bool:
        """
        Check if user can access an article.
        Returns (has_access, access_level, preview_pages).
        """
        # Public articles are accessible to all
        if not article.is_premium:
            return True, AccessLevel.FULL, 0

        # Check for specific article access override first
        if self.plan:
            try:
                access = PlanArticleAccess.objects.get(
                    plan=self.plan,
                    article=article
                )
                if access.access_level == AccessLevel.NONE:
                    return False, AccessLevel.NONE, 0
                elif access.access_level == AccessLevel.PREVIEW_ONLY:
                    return True, AccessLevel.PREVIEW_ONLY, access.preview_page_count
                else:
                    return True, AccessLevel.FULL, 0
            except PlanArticleAccess.DoesNotExist:
                pass

        # Fall back to magazine check
        return self.can_read_magazine(article.magazine)

    def can_read_article_with_quota(self, article: MagazineArticle) -> bool:
        """
        Check article access including monthly quota enforcement.
        Basic plans have limited articles per month.
        """
        has_access, access_level, preview_pages = self.can_read_article(article)

        # Unauthenticated users or users without active subscriptions
        if not self.is_authenticated or not self.subscription:
            if article.is_premium:
                settings = QuotaSettings.get_settings()
                if self.device_id:
                    quota, _ = DeviceQuota.objects.get_or_create(device_id=self.device_id)
                    if quota.articles_read < settings.free_articles:
                        return True, AccessLevel.FULL, 0
                return False, AccessLevel.NONE, 0
            return has_access, access_level, preview_pages

        if not has_access or access_level == AccessLevel.FULL:
            return has_access, access_level, preview_pages

        # Check quota for Basic plan
        if self.plan and self.plan.max_articles_per_month:
            quota_usage = self.subscription.articles_read_this_month
            limit = self.plan.max_articles_per_month

            if limit is not None and quota_usage >= limit:
                return False, AccessLevel.NONE, 0

        return has_access, access_level, preview_pages

    def record_article_read(self, article: MagazineArticle) -> None:
        """Record that user read an article for quota tracking."""
        if not self.is_authenticated or not self.subscription:
            if self.device_id:
                quota, _ = DeviceQuota.objects.get_or_create(device_id=self.device_id)
                quota.articles_read += 1
                quota.save(update_fields=['articles_read', 'updated_at'])
            return

        # Update subscription if needed
        sub = self.subscription
        now = timezone.now()

        # Reset quota if new month
        if sub.reset_usage_at and sub.reset_usage_at <= now:
            sub.articles_read_this_month = 0
            # Set next reset date
            from dateutil.relativedelta import relativedelta
            sub.reset_usage_at = now + relativedelta(months=1)

        sub.articles_read_this_month += 1
        sub.save(update_fields=['articles_read_this_month', 'reset_usage_at', 'updated_at'])

    def get_user_tier(self) -> int:
        """Get user's subscription tier level (0 = free/no subscription)."""
        if self.plan:
            return self.plan.tier_level
        return 0

    def get_remaining_quota(self) -> Optional[int]:
        """Get remaining article reads for the month."""
        if not self.subscription or not self.plan:
            return None

        max_articles = self.plan.max_articles_per_month
        if max_articles is None:
            return None  # Unlimited

        used = self.subscription.articles_read_this_month
        return max(0, max_articles - used)


# Convenience functions

def check_magazine_access(user: Optional[User], magazine: Magazine, device_id: Optional[str] = None) -> tuple:
    """Check if user can access a magazine."""
    service = AccessControlService(user, device_id)
    return service.can_read_magazine(magazine)


def check_article_access(user: Optional[User], article: MagazineArticle, device_id: Optional[str] = None) -> tuple:
    """Check if user can access an article."""
    service = AccessControlService(user, device_id)
    return service.can_read_article(article)


def check_article_access_with_quota(user: Optional[User], article: MagazineArticle, device_id: Optional[str] = None) -> tuple:
    """Check article access including quota enforcement."""
    service = AccessControlService(user, device_id)
    return service.can_read_article_with_quota(article)


def record_read(user: Optional[User], article: MagazineArticle, device_id: Optional[str] = None) -> None:
    """Record an article read for quota tracking."""
    service = AccessControlService(user, device_id)
    service.record_article_read(article)
