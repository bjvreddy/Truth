from django.contrib import admin
from .models import SubscriptionPlan, PlanFeature, UserSubscription, PlanMagazineAccess, PlanArticleAccess, QuotaSettings


class PlanFeatureInline(admin.TabularInline):
    model = PlanFeature
    extra = 1


@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    list_display = ["name", "price_monthly", "price_yearly", "price_lifetime", "tier_level", "is_active", "is_default"]
    list_filter = ["is_active", "is_default", "tier_level", "currency"]
    search_fields = ["name", "slug"]
    prepopulated_fields = {"slug": ("name",)}
    inlines = [PlanFeatureInline]

    fieldsets = (
        (None, {
            "fields": ("name", "slug", "description")
        }),
        ("Pricing", {
            "fields": ("price_monthly", "price_yearly", "price_lifetime", "currency", "duration_days")
        }),
        ("Features", {
            "fields": ("tier_level", "max_articles_per_month", "max_audio_minutes_per_month",
                      "is_active", "is_default", "is_trial", "trial_days")
        }),
        ("Stripe", {
            "fields": ("stripe_price_id_monthly", "stripe_price_id_yearly")
        }),
        ("Display", {
            "fields": ("sort_order", "metadata")
        }),
    )


@admin.register(PlanFeature)
class PlanFeatureAdmin(admin.ModelAdmin):
    list_display = ["plan", "feature_key", "display_name", "feature_value"]
    list_filter = ["plan", "feature_key"]
    search_fields = ["feature_key", "display_name"]


@admin.register(UserSubscription)
class UserSubscriptionAdmin(admin.ModelAdmin):
    list_display = ["user", "plan", "status", "start_date", "end_date", "auto_renew"]
    list_filter = ["status", "plan", "auto_renew"]
    search_fields = ["user__username", "stripe_customer_id", "stripe_subscription_id"]
    raw_id_fields = ["user", "plan"]


@admin.register(PlanMagazineAccess)
class PlanMagazineAccessAdmin(admin.ModelAdmin):
    list_display = ["plan", "magazine", "access_level", "preview_page_count"]
    list_filter = ["access_level", "plan"]
    raw_id_fields = ["plan", "magazine"]


@admin.register(PlanArticleAccess)
class PlanArticleAccessAdmin(admin.ModelAdmin):
    list_display = ["plan", "article", "access_level", "preview_page_count"]
    list_filter = ["access_level", "plan"]
    raw_id_fields = ["plan", "article"]

@admin.register(QuotaSettings)
class QuotaSettingsAdmin(admin.ModelAdmin):
    list_display = ["id", "free_articles", "free_magazines", "free_videos", "is_lifetime"]
