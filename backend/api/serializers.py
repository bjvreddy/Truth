from django.contrib.auth.models import User
from rest_framework import serializers
from magazines.models import Magazine, MagazineArticle, ArticleMedia, Category, YouTubeVideo
from subscriptions.models import SubscriptionPlan, UserSubscription, PlanFeature, PlanMagazineAccess, PlanArticleAccess, SubscriptionAuditLog
from users.models import UserProfile, UserActivityLog
from .models import HomepageSection



class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "sort_order", "is_active"]


class ArticleMediaSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleMedia
        fields = [
            "id", "media_type", "title", "description",
            "youtube_video_id", "youtube_start_time", "youtube_end_time",
            "audio_file_url", "audio_duration_seconds",
            "image_urls", "display_position", "sort_order", "is_active"
        ]


class YouTubeVideoSerializer(serializers.ModelSerializer):
    class Meta:
        model = YouTubeVideo
        fields = ["id", "title", "youtube_id", "description", "published_at", "is_active"]
        read_only_fields = ["id", "published_at"]


class YouTubeVideoAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = YouTubeVideo
        fields = "__all__"


class MagazineArticleSerializer(serializers.ModelSerializer):
    media = ArticleMediaSerializer(many=True, read_only=True)
    has_access = serializers.SerializerMethodField()
    magazine_title = serializers.SerializerMethodField()
    magazine_slug = serializers.SerializerMethodField()
    magazine_status = serializers.SerializerMethodField()
    youtube_video_detail = YouTubeVideoSerializer(source='youtube_video', read_only=True)
    youtube_url = serializers.URLField(write_only=True, required=False, allow_null=True)

    class Meta:
        model = MagazineArticle
        fields = [
            "id", "magazine", "magazine_title", "magazine_slug", "magazine_status",
            "article_number", "page_start", "page_end",
            "title", "author", "excerpt", "content_text", "read_time_minutes",
            "is_featured", "is_premium", "featured_image_url", "scheduled_at",
            "sort_order", "media", "has_access", "youtube_video", "youtube_video_detail",
            "youtube_url", "created_at", "updated_at"
        ]

    def get_magazine_title(self, obj):
        return obj.magazine.title if obj.magazine else None

    def get_magazine_slug(self, obj):
        return obj.magazine.slug if obj.magazine else None

    def get_magazine_status(self, obj):
        return obj.magazine.status if obj.magazine else "published"

    def get_has_access(self, obj):
        # Access check handled in view
        request = self.context.get('request')
        if request and hasattr(request, '_access_check'):
            return request._access_check
        return True

    def validate(self, data):
        """Validate multilingual content."""
        title = data.get('title', {})
        content_text = data.get('content_text', {})
        
        # Enforce Telugu content presence
        if not title or not title.get('te'):
            raise serializers.ValidationError({"title": "Telugu title is required."})
            
        if not content_text or not content_text.get('te'):
            # For manual articles, content_text is required. 
            if not data.get('page_start') and not data.get('page_end'):
                raise serializers.ValidationError({"content_text": "Telugu content is required for manual articles."})
        
        return data

    def create(self, validated_data):
        youtube_url = validated_data.pop('youtube_url', None)
        article = super().create(validated_data)
        
        if youtube_url:
            try:
                from api.services.youtube_service import extract_video_id
                video_id = extract_video_id(youtube_url)
                if video_id:
                    ArticleMedia.objects.create(
                        article=article,
                        media_type="youtube",
                        youtube_video_id=video_id,
                        display_position="top"
                    )
            except Exception as e:
                import logging
                logging.getLogger(__name__).error(f"Failed to extract YouTube ID or create media: {e}")
        
        return article

    def update(self, instance, validated_data):
        youtube_url = validated_data.pop('youtube_url', None)
        article = super().update(instance, validated_data)
        
        if youtube_url is not None:
            try:
                from api.services.youtube_service import extract_video_id
                if youtube_url:
                    video_id = extract_video_id(youtube_url)
                    if video_id:
                        # Find existing youtube media or create new
                        media_obj = ArticleMedia.objects.filter(article=article, media_type="youtube").first()
                        if media_obj:
                            media_obj.youtube_video_id = video_id
                            media_obj.save()
                        else:
                            ArticleMedia.objects.create(
                                article=article,
                                media_type="youtube",
                                youtube_video_id=video_id,
                                display_position="top"
                            )
                else:
                    # If youtube_url is blank/null, delete any existing youtube media
                    ArticleMedia.objects.filter(article=article, media_type="youtube").delete()
            except Exception as e:
                import logging
                logging.getLogger(__name__).error(f"Failed to update YouTube ID or media: {e}")
        
        return article


class MagazineListSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    article_count = serializers.SerializerMethodField()
    has_access = serializers.SerializerMethodField()

    class Meta:
        model = Magazine
        fields = [
            "id", "title", "slug", "edition_number", "edition_date",
            "category", "cover_image_url", "cover_image_thumbnail_url",
            "pdf_page_count", "is_premium", "status", "published_at",
            "article_count", "has_access"
        ]

    def get_article_count(self, obj):
        return obj.articles.count()

    def get_has_access(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, '_magazine_access'):
            return request._magazine_access[0]
        return True


class MagazineDetailSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    articles = MagazineArticleSerializer(many=True, read_only=True)

    class Meta:
        model = Magazine
        fields = [
            "id", "title", "subtitle", "slug", "edition_number", "edition_date",
            "category", "tags", "cover_image_url", "cover_image_thumbnail_url",
            "pdf_url", "pdf_page_count", "pdf_file_size_bytes",
            "is_premium", "status", "published_at", "articles"
        ]


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    features_count = serializers.SerializerMethodField()

    class Meta:
        model = SubscriptionPlan
        fields = [
            "id", "slug", "name", "description",
            "price_monthly", "price_yearly", "price_lifetime", "currency",
            "duration_days", "tier_level", "max_articles_per_month",
            "max_audio_minutes_per_month", "is_active", "is_default",
            "is_trial", "trial_days", "sort_order", "features_count"
        ]

    def get_features_count(self, obj):
        return obj.features.count()


class UserSubscriptionSerializer(serializers.ModelSerializer):
    plan = SubscriptionPlanSerializer(read_only=True)
    is_active = serializers.ReadOnlyField()
    remaining_quota = serializers.SerializerMethodField()

    class Meta:
        model = UserSubscription
        fields = [
            "id", "plan", "status", "start_date", "end_date",
            "auto_renew", "articles_read_this_month", "is_active",
            "remaining_quota", "audio_minutes_this_month"
        ]

    def get_remaining_quota(self, obj):
        if obj.plan and obj.plan.max_articles_per_month:
            return max(0, obj.plan.max_articles_per_month - obj.articles_read_this_month)
        return None


# Plan Feature Serializers
class PlanFeatureSerializer(serializers.ModelSerializer):
    class Meta:
        model = PlanFeature
        fields = ["id", "plan", "feature_key", "feature_value", "display_name", "display_description", "created_at"]


class PlanMagazineAccessSerializer(serializers.ModelSerializer):
    magazine_title = serializers.SerializerMethodField()
    plan_name = serializers.SerializerMethodField()

    class Meta:
        model = PlanMagazineAccess
        fields = ["id", "plan", "plan_name", "magazine", "magazine_title", "access_level", "preview_page_count", "created_at"]

    def get_magazine_title(self, obj):
        return obj.magazine.title.get("en", "")

    def get_plan_name(self, obj):
        return obj.plan.name.get("en", "")


class PlanArticleAccessSerializer(serializers.ModelSerializer):
    article_title = serializers.SerializerMethodField()
    plan_name = serializers.SerializerMethodField()

    class Meta:
        model = PlanArticleAccess
        fields = ["id", "plan", "plan_name", "article", "article_title", "access_level", "preview_page_count", "created_at"]

    def get_article_title(self, obj):
        return obj.article.title.get("en", "")

    def get_plan_name(self, obj):
        return obj.plan.name.get("en", "")


# Read Tracking Serializers
class ReadTrackingSerializer(serializers.Serializer):
    article_id = serializers.UUIDField()
    read_at = serializers.DateTimeField()
    remaining_quota = serializers.IntegerField(allow_null=True)


class ReadingStatsSerializer(serializers.Serializer):
    total_read = serializers.IntegerField()
    this_month = serializers.IntegerField()
    limit = serializers.IntegerField()
    remaining = serializers.IntegerField()
    unlimited = serializers.BooleanField()
    quota_resets_at = serializers.DateTimeField(allow_null=True)


class HomepageSectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = HomepageSection
        fields = [
            "id", "title", "subtitle", "section_type",
            "sort_order", "is_active", "content",
            "created_at", "updated_at"
        ]


# Admin User Page Serializers
class UserActivityLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserActivityLog
        fields = ["id", "activity_type", "object_id", "details", "timestamp"]


class SubscriptionAuditLogSerializer(serializers.ModelSerializer):
    admin_username = serializers.CharField(source="admin.username", read_only=True)

    class Meta:
        model = SubscriptionAuditLog
        fields = [
            "id", "admin", "admin_username", "action", "old_plan_name",
            "new_plan_name", "end_date", "notes", "timestamp"
        ]


class UserProfileAdminSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            "preferred_language", "notification_enabled",
            "total_articles_read", "total_pdf_pages_read", "total_videos_watched"
        ]


class UserAdminSerializer(serializers.ModelSerializer):
    profile = UserProfileAdminSerializer(read_only=True)
    active_subscription = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name",
            "is_active", "is_staff", "date_joined", "profile", "active_subscription"
        ]

    def get_active_subscription(self, obj):
        # Retrieve the user's active subscription if any
        sub = obj.subscriptions.filter(status="active").first()
        if sub:
            return {
                "id": str(sub.id),
                "plan_id": str(sub.plan.id),
                "plan_name": sub.plan.name.get("en", ""),
                "tier_level": sub.plan.tier_level,
                "status": sub.status,
                "start_date": sub.start_date.isoformat(),
                "end_date": sub.end_date.isoformat() if sub.end_date else None,
                "articles_read_this_month": sub.articles_read_this_month,
                "max_articles_per_month": sub.plan.max_articles_per_month
            }
        return None


