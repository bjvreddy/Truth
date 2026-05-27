from django.contrib import admin
from .models import HomepageSection

@admin.register(HomepageSection)
class HomepageSectionAdmin(admin.ModelAdmin):
    list_display = ["section_type", "title_en", "sort_order", "is_active"]
    list_filter = ["section_type", "is_active"]
    ordering = ["sort_order"]

    def title_en(self, obj):
        return obj.title.get("en", "") if isinstance(obj.title, dict) else str(obj.title)
    title_en.short_description = "Title (EN)"
