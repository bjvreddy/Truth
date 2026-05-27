from django.contrib import admin
from .models import Category, Magazine, MagazineArticle, ArticleMedia


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "sort_order", "is_active"]
    prepopulated_fields = {"slug": ("name",)}


class ArticleInline(admin.TabularInline):
    model = MagazineArticle
    extra = 0
    fields = ["article_number", "title", "author", "page_start", "page_end", "is_premium"]


@admin.register(Magazine)
class MagazineAdmin(admin.ModelAdmin):
    list_display = ["title", "edition_number", "edition_date", "category", "status", "is_premium"]
    list_filter = ["status", "category", "is_premium", "created_at"]
    search_fields = ["title", "slug"]
    prepopulated_fields = {"slug": ("title", "edition_number")}
    inlines = [ArticleInline]
    fieldsets = (
        (None, {
            "fields": ("title", "subtitle", "slug", "category", "tags")
        }),
        ("Edition Info", {
            "fields": ("edition_number", "edition_date")
        }),
        ("Media", {
            "fields": ("cover_image_url", "cover_image_thumbnail_url", "pdf_url",
                      "pdf_page_count", "pdf_file_size_bytes")
        }),
        ("Status", {
            "fields": ("status", "is_premium", "published_at", "seo_metadata")
        }),
        ("Metadata", {
            "fields": ("created_by", "created_at", "updated_at"),
            "classes": ("collapse",)
        }),
    )
    readonly_fields = ["created_at", "updated_at"]

    def save_model(self, request, obj, form, change):
        if not change:
            obj.created_by = request.user
        super().save_model(request, obj, form, change)


@admin.register(MagazineArticle)
class MagazineArticleAdmin(admin.ModelAdmin):
    list_display = ["title", "magazine", "page_start", "page_end", "is_featured", "is_premium"]
    list_filter = ["magazine", "is_featured", "is_premium"]
    search_fields = ["title", "author"]
    inlines = []


@admin.register(ArticleMedia)
class ArticleMediaAdmin(admin.ModelAdmin):
    list_display = ["article", "media_type", "display_position", "is_active"]
    list_filter = ["media_type", "display_position", "is_active"]
