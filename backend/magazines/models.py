import uuid
from django.db import models
from django.contrib.auth.models import User


class Category(models.Model):
    """Magazine category for organizing content."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.JSONField()  # {te: "వార్తలు", en: "News", hi: "समाचार"}
    slug = models.SlugField(max_length=100, unique=True)
    description = models.JSONField(null=True, blank=True)
    sort_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ["sort_order", "name"]

    def __str__(self):
        return self.name.get("en", "Category")


class Magazine(models.Model):
    """Magazine edition model."""
    STATUS_CHOICES = [
        ("draft", "Draft"),
        ("review", "Review"),
        ("published", "Published"),
        ("archived", "Archived"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.JSONField()  # {te: "", en: "", hi: ""}
    subtitle = models.JSONField(null=True, blank=True)
    slug = models.SlugField(max_length=200, unique=True)
    edition_number = models.IntegerField()
    edition_date = models.DateField()
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name="magazines")
    tags = models.JSONField(default=list)  # ["politics", "sports"]

    # Media fields
    cover_image_url = models.URLField(max_length=500, blank=True, null=True)
    cover_image_thumbnail_url = models.URLField(max_length=500, blank=True, null=True)
    pdf_url = models.URLField(max_length=500, blank=True, null=True)
    pdf_page_count = models.IntegerField(default=0)
    pdf_file_size_bytes = models.BigIntegerField(default=0)

    # Access control
    is_premium = models.BooleanField(default=False)

    # Status and publication
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="draft")
    published_at = models.DateTimeField(null=True, blank=True)

    # SEO
    seo_metadata = models.JSONField(default=dict, blank=True)

    # Metadata
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name="created_magazines")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-edition_date", "-edition_number"]
        indexes = [
            models.Index(fields=["status", "published_at"]),
            models.Index(fields=["slug"]),
            models.Index(fields=["category", "status"]),
        ]

    def __str__(self):
        return f"{self.title.get('en', 'Magazine')} #{self.edition_number}"


class MagazineArticle(models.Model):
    """Article within a magazine."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    magazine = models.ForeignKey(Magazine, on_delete=models.CASCADE, null=True, blank=True, related_name="articles")
    article_number = models.IntegerField(default=1)

    # Page range in PDF (Optional for manual articles)
    page_start = models.IntegerField(null=True, blank=True)
    page_end = models.IntegerField(null=True, blank=True)

    # Content
    title = models.JSONField()  # {te: "", en: "", hi: ""}
    author = models.CharField(max_length=200, blank=True, null=True)
    excerpt = models.JSONField(null=True, blank=True)
    content_text = models.JSONField(null=True, blank=True)  # Full text for SEO

    # Features
    read_time_minutes = models.IntegerField(default=5)
    is_featured = models.BooleanField(default=False)
    is_premium = models.BooleanField(default=False)
    featured_image_url = models.URLField(max_length=500, blank=True, null=True)
    scheduled_at = models.DateTimeField(null=True, blank=True)
    youtube_video = models.ForeignKey('YouTubeVideo', on_delete=models.SET_NULL, null=True, blank=True, related_name="articles")

    sort_order = models.IntegerField(default=0)
    seo_metadata = models.JSONField(default=dict, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "article_number"]
        verbose_name_plural = "Magazine Articles"
        indexes = [
            models.Index(fields=["magazine", "sort_order"]),
        ]

    def __str__(self):
        return self.title.get("en", f"Article #{self.article_number}")


class ArticleMedia(models.Model):
    """Media attachments for articles (YouTube, Audio, Images)."""
    MEDIA_TYPE_CHOICES = [
        ("youtube", "YouTube Video"),
        ("audio", "Audio File"),
        ("image_gallery", "Image Gallery"),
    ]

    POSITION_CHOICES = [
        ("top", "Top - Above Article"),
        ("inline", "Inline - Floating Panel"),
        ("bottom", "Bottom - Below Article"),
        ("sidebar", "Sidebar - Collapsible"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    article = models.ForeignKey(MagazineArticle, on_delete=models.CASCADE, related_name="media")
    media_type = models.CharField(max_length=20, choices=MEDIA_TYPE_CHOICES)

    # Content
    title = models.JSONField(null=True, blank=True)
    description = models.JSONField(null=True, blank=True)

    # YouTube
    youtube_video_id = models.CharField(max_length=20, blank=True, null=True)
    youtube_start_time = models.IntegerField(default=0)
    youtube_end_time = models.IntegerField(null=True, blank=True)

    # Audio
    audio_file_url = models.URLField(max_length=500, blank=True, null=True)
    audio_duration_seconds = models.IntegerField(default=0)
    audio_transcript_url = models.URLField(max_length=500, blank=True, null=True)
    audio_generated = models.BooleanField(default=False)

    # Image Gallery
    image_urls = models.JSONField(default=list)  # ["url1", "url2"]

    # Display
    display_position = models.CharField(max_length=20, choices=POSITION_CHOICES, default="sidebar")
    sort_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order"]

    def __str__(self):
        return f"{self.media_type} - {self.article.title.get('en', 'Article')}"


class YouTubeVideo(models.Model):
    """Stand‑alone YouTube videos that can be shared independently."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=255)
    youtube_id = models.CharField(max_length=20, unique=True)  # e.g., dQw4w9WgXcQ
    description = models.TextField(blank=True)
    published_at = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["-published_at"]

    def __str__(self):
        return self.title
