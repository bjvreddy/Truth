import logging
from rest_framework import serializers
from .models import Category, Magazine, MagazineArticle, ArticleMedia

logger = logging.getLogger(__name__)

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


class MagazineArticleSerializer(serializers.ModelSerializer):
    media = ArticleMediaSerializer(many=True, read_only=True)
    youtube_url = serializers.URLField(write_only=True, required=False, allow_null=True)

    class Meta:
        model = MagazineArticle
        fields = [
            "id", "magazine", "article_number", "page_start", "page_end",
            "title", "author", "excerpt", "content_text",
            "read_time_minutes", "is_featured", "is_premium",
            "featured_image_url", "scheduled_at", "sort_order", "media",
            "youtube_url"
        ]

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
                logger.error(f"Failed to extract YouTube ID or create media: {e}")
        
        return article


class MagazineListSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    article_count = serializers.SerializerMethodField()

    class Meta:
        model = Magazine
        fields = [
            "id", "title", "slug", "edition_number", "edition_date",
            "category", "cover_image_url", "cover_image_thumbnail_url",
            "pdf_page_count", "is_premium", "status", "published_at",
            "article_count"
        ]

    def get_article_count(self, obj):
        return obj.articles.count()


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


class MagazineSerializer(serializers.ModelSerializer):
    """Full magazine serializer for admin use."""
    category_id = serializers.UUIDField(required=False, write_only=True, allow_null=True)
    category = CategorySerializer(read_only=True)
    article_count = serializers.SerializerMethodField()
    articles = MagazineArticleSerializer(many=True, required=False)

    class Meta:
        model = Magazine
        fields = [
            "id", "title", "subtitle", "slug", "edition_number", "edition_date",
            "category", "category_id", "tags", "cover_image_url", "cover_image_thumbnail_url",
            "pdf_url", "pdf_page_count", "pdf_file_size_bytes",
            "is_premium", "status", "published_at", "created_at", "updated_at",
            "article_count", "articles"
        ]

    def get_article_count(self, obj):
        return obj.articles.count()

    def create(self, validated_data):
        try:
            articles_data = validated_data.pop('articles', [])
            category_id = validated_data.pop('category_id', None)
            
            if category_id:
                validated_data['category_id'] = category_id
            
            logger.info(f"Creating magazine with slug: {validated_data.get('slug')}")
            magazine = Magazine.objects.create(**validated_data)
            
            for i, article_data in enumerate(articles_data):
                article_data['article_number'] = article_data.get('article_number', i + 1)
                MagazineArticle.objects.create(magazine=magazine, **article_data)
            
            logger.info(f"Successfully created magazine and {len(articles_data)} articles")
            return magazine
        except Exception as e:
            logger.exception(f"Error in MagazineSerializer.create: {str(e)}")
            raise serializers.ValidationError({"detail": str(e)})
