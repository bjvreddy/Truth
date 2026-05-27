import uuid
from django.db import models

class HomepageSection(models.Model):
    SECTION_TYPES = [
        ("hero", "Hero"),
        ("why_choose_us", "Why Choose Us"),
        ("choose_your_plan", "Choose Your Plan"),
        ("latest_magazines", "Latest Magazines"),
        ("faqs", "FAQs"),
        ("custom", "Custom Section"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.JSONField(default=dict, blank=True)      # Translatable title: {"en": "...", "te": "...", "hi": "..."}
    subtitle = models.JSONField(default=dict, blank=True)   # Translatable subtitle: {"en": "...", "te": "...", "hi": "..."}
    section_type = models.CharField(max_length=50, choices=SECTION_TYPES)
    sort_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    content = models.JSONField(default=dict, blank=True)    # JSON payload structure specific to the section type
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "created_at"]

    def __str__(self):
        return f"{self.get_section_type_display()} - {self.title.get('en', '')}"
