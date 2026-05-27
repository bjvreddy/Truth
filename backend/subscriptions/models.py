import uuid
from django.db import models
from django.contrib.auth.models import User


class QuotaSettings(models.Model):
    """Global settings for free tier quotas."""
    free_articles = models.IntegerField(default=10)
    free_magazines = models.IntegerField(default=1)
    free_videos = models.IntegerField(default=10)
    is_lifetime = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "Quota Settings"

    def __str__(self):
        return "Global Quota Settings"

    @classmethod
    def get_settings(cls):
        obj, created = cls.objects.get_or_create(id=1)
        return obj


class SubscriptionPlan(models.Model):
    """Subscription plan model."""
    TIER_CHOICES = [
        (0, "Free"),
        (1, "Basic"),
        (2, "Monthly"),
        (3, "Yearly"),
        (4, "Lifetime"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    slug = models.SlugField(max_length=50, unique=True)
    name = models.JSONField()  # {te: "", en: "", hi: ""}
    description = models.JSONField(null=True, blank=True)

    # Pricing
    price_monthly = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    price_yearly = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    price_lifetime = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    currency = models.CharField(max_length=3, default="USD")

    # Duration
    duration_days = models.IntegerField(default=30)  # -1 for lifetime

    # Plan features
    is_active = models.BooleanField(default=True)
    is_default = models.BooleanField(default=False)
    is_trial = models.BooleanField(default=False)
    trial_days = models.IntegerField(default=0)

    # Access limits
    tier_level = models.IntegerField(choices=TIER_CHOICES, default=0)
    max_articles_per_month = models.IntegerField(null=True, blank=True)  # null = unlimited
    max_audio_minutes_per_month = models.IntegerField(null=True, blank=True)

    # Stripe integration
    stripe_price_id_monthly = models.CharField(max_length=100, blank=True, null=True)
    stripe_price_id_yearly = models.CharField(max_length=100, blank=True, null=True)

    # Metadata
    metadata = models.JSONField(default=dict, blank=True)
    sort_order = models.IntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "tier_level"]

    def __str__(self):
        return self.name.get("en", "Plan")

    @property
    def is_lifetime(self):
        return self.duration_days == -1 or self.price_lifetime is not None


class PlanFeature(models.Model):
    """Features associated with a subscription plan."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.CASCADE, related_name="features")
    feature_key = models.CharField(max_length=50)
    feature_value = models.JSONField()  # Boolean, number, etc.
    display_name = models.JSONField(null=True, blank=True)
    display_description = models.JSONField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["plan", "feature_key"]

    def __str__(self):
        return f"{self.plan.name.get('en')} - {self.feature_key}"


class UserSubscription(models.Model):
    """User's active subscription."""
    STATUS_CHOICES = [
        ("active", "Active"),
        ("past_due", "Past Due"),
        ("canceled", "Canceled"),
        ("expired", "Expired"),
        ("trialing", "Trialing"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="subscriptions")
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.PROTECT, related_name="user_subscriptions")

    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")

    # Billing
    stripe_subscription_id = models.CharField(max_length=100, blank=True, null=True)
    stripe_customer_id = models.CharField(max_length=100, blank=True, null=True)

    # Period
    start_date = models.DateTimeField(auto_now_add=True)
    end_date = models.DateTimeField(null=True, blank=True)
    canceled_at = models.DateTimeField(null=True, blank=True)
    auto_renew = models.BooleanField(default=True)

    # Usage tracking
    articles_read_this_month = models.IntegerField(default=0)
    audio_minutes_this_month = models.IntegerField(default=0)
    reset_usage_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["user", "status"]),
            models.Index(fields=["end_date"]),
        ]

    def __str__(self):
        return f"{self.user.username} - {self.plan.name.get('en')}"

    @property
    def is_active(self):
        return self.status == "active" and (self.end_date is None or self.end_date > timezone.now())


class PlanMagazineAccess(models.Model):
    """Magazine-level access overrides for plans."""
    ACCESS_LEVEL_CHOICES = [
        ("full", "Full Access"),
        ("preview_only", "Preview Only"),
        ("none", "No Access"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.CASCADE, related_name="magazine_access")
    magazine = models.ForeignKey("magazines.Magazine", on_delete=models.CASCADE, related_name="plan_access")
    access_level = models.CharField(max_length=20, choices=ACCESS_LEVEL_CHOICES, default="full")
    preview_page_count = models.IntegerField(default=2)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["plan", "magazine"]

    def __str__(self):
        return f"{self.plan.name.get('en')} -> {self.magazine.title.get('en')}"


class PlanArticleAccess(models.Model):
    """Article-level access overrides for plans."""
    ACCESS_LEVEL_CHOICES = [
        ("full", "Full Access"),
        ("preview_only", "Preview Only"),
        ("none", "No Access"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.CASCADE, related_name="article_access")
    article = models.ForeignKey("magazines.MagazineArticle", on_delete=models.CASCADE, related_name="plan_access")
    access_level = models.CharField(max_length=20, choices=ACCESS_LEVEL_CHOICES, default="full")
    preview_page_count = models.IntegerField(default=2)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["plan", "article"]

    def __str__(self):
        return f"{self.plan.name.get('en')} -> {self.article.title.get('en')}"


class SubscriptionAuditLog(models.Model):
    """Tracks manual updates/grants to subscriptions by admin staff."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="subscription_audit_logs")
    admin = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="performed_audit_logs")
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=50)  # e.g., "grant", "revoke", "update"
    old_plan_name = models.CharField(max_length=150, blank=True, null=True)
    new_plan_name = models.CharField(max_length=150, blank=True, null=True)
    end_date = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self):
        admin_username = self.admin.username if self.admin else "System"
        return f"{admin_username} {self.action} {self.user.username} - {self.timestamp}"

