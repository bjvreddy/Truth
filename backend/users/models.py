import uuid
from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):
    """Extended user profile."""
    LANGUAGE_CHOICES = [
        ("te", "Telugu"),
        ("en", "English"),
        ("hi", "Hindi"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")

    # Preferences
    preferred_language = models.CharField(max_length=2, choices=LANGUAGE_CHOICES, default="en")
    notification_enabled = models.BooleanField(default=True)

    # Stripe customer
    stripe_customer_id = models.CharField(max_length=100, blank=True, null=True)

    # Lifetime tracking stats
    total_articles_read = models.IntegerField(default=0)
    total_pdf_pages_read = models.IntegerField(default=0)
    total_videos_watched = models.IntegerField(default=0)

    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profile: {self.user.username}"


class UserActivityLog(models.Model):
    """Logs detailed user activity for the past 30 days."""
    ACTIVITY_CHOICES = [
        ("article_read", "Article Read"),
        ("pdf_page_view", "PDF Page View"),
        ("video_view", "Video View"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="activity_logs", null=True, blank=True)
    device_id = models.CharField(max_length=255, null=True, blank=True, db_index=True)
    activity_type = models.CharField(max_length=20, choices=ACTIVITY_CHOICES)
    object_id = models.CharField(max_length=100, blank=True, null=True)  # UUID of article, magazine, or video
    details = models.JSONField(default=dict, blank=True)  # e.g., {"page_number": 5, "title": "Vartalaap"}
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self):
        user_display = self.user.username if self.user else f"Device {self.device_id}"
        return f"{user_display} - {self.activity_type} - {self.timestamp}"


class DeviceQuota(models.Model):
    """Tracks quota usage per unauthenticated device."""
    device_id = models.CharField(max_length=255, unique=True, primary_key=True)
    articles_read = models.IntegerField(default=0)
    magazines_read = models.IntegerField(default=0)
    videos_watched = models.IntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Device {self.device_id} Quota"


def create_user_profile(sender, instance, created, **kwargs):
    """Create a UserProfile when a new User is created."""
    if created:
        UserProfile.objects.create(user=instance)


models.signals.post_save.connect(create_user_profile, sender=User)

