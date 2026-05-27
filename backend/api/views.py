import os
import uuid
import fitz  # PyMuPDF
import logging
from django.conf import settings
from django.utils import timezone
from django.core.cache import cache
from django.db.models import Q

from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import viewsets, status, generics
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.parsers import MultiPartParser, FormParser

from magazines.models import Magazine, MagazineArticle, ArticleMedia, Category, YouTubeVideo
from magazines.serializers import MagazineSerializer
from django.contrib.auth.models import User
from subscriptions.models import SubscriptionPlan, UserSubscription, PlanFeature, PlanMagazineAccess, PlanArticleAccess, SubscriptionAuditLog
from users.models import UserProfile, UserActivityLog
from .models import HomepageSection
from .serializers import (
    MagazineListSerializer, MagazineDetailSerializer,
    MagazineArticleSerializer, ArticleMediaSerializer,
    CategorySerializer, SubscriptionPlanSerializer,
    UserSubscriptionSerializer, PlanFeatureSerializer,
    PlanMagazineAccessSerializer, PlanArticleAccessSerializer,
    ReadTrackingSerializer, ReadingStatsSerializer,
    YouTubeVideoSerializer, YouTubeVideoAdminSerializer,
    HomepageSectionSerializer,
    UserAdminSerializer, UserActivityLogSerializer,
    SubscriptionAuditLogSerializer
)

from .services.access_control import AccessControlService, check_article_access_with_quota, record_read
from .services.read_tracking import ReadTrackingService, check_reading_quota, get_reading_history
from .services.pdf_extractor import PDFExtractor, extract_articles_from_pdf
from .services.cover_service import extract_cover_from_bytes, extract_thumbnail_from_bytes
from .services.s3_storage import get_s3_service, upload_cover_image, upload_thumbnail
from .services.auth_service import RegisterView, LoginView, LogoutView, PasswordResetRequestView
from .services.plan_service import (
    PlanFeatureViewSet, PlanMagazineAccessViewSet,
    PlanArticleAccessViewSet, SubscriptionPlanAdminViewSet
)
from .services.seo_service import robots_txt_view, sitemap_view

logger = logging.getLogger(__name__)

class CategoryViewSet(viewsets.ModelViewSet):
    """API endpoint for categories."""
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]

    @action(detail=False, methods=['get'])
    def admin_list(self, request):
        """List all categories for admin (including inactive)."""
        queryset = Category.objects.all()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)


class YouTubeVideoViewSet(viewsets.ModelViewSet):
    """API endpoint for YouTube videos."""
    queryset = YouTubeVideo.objects.all()

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return YouTubeVideoAdminSerializer
        return YouTubeVideoSerializer

    def get_permissions(self):
        permission_classes = [AllowAny] # Changed from IsAdminUser for dev
        return [permission() for permission in permission_classes]

    def get_queryset(self):
        if self.request and self.request.user and self.request.user.is_staff:
            return YouTubeVideo.objects.all()
        return YouTubeVideo.objects.filter(is_active=True)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        data = serializer.data

        # Check video access for unauthenticated users
        has_access = True
        device_id = request.headers.get("X-Device-Id") or request.COOKIES.get("device_id")
        
        if not request.user.is_authenticated:
            from subscriptions.models import QuotaSettings
            from users.models import DeviceQuota
            settings = QuotaSettings.get_settings()
            if device_id:
                quota, _ = DeviceQuota.objects.get_or_create(device_id=device_id)
                if quota.videos_watched >= settings.free_videos:
                    has_access = False
            else:
                has_access = False

        data["has_access"] = has_access
        return Response(data)


class MagazineViewSet(viewsets.ModelViewSet):
    """API endpoint for magazines."""
    queryset = Magazine.objects.all()
    serializer_class = MagazineSerializer
    permission_classes = [AllowAny] # Changed from IsAdminUser for dev

    def create(self, request, *args, **kwargs):
        logger.info(f"Incoming magazine creation request: {request.data.get('slug')}")
        serializer = self.get_serializer(data=request.data)
        if not serializer.is_valid():
            logger.error(f"Magazine validation failed. Data: {request.data}")
            logger.error(f"Errors: {serializer.errors}")
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            self.perform_create(serializer)
            headers = self.get_success_headers(serializer.data)
            return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)
        except Exception as e:
            logger.exception(f"Error during magazine creation: {str(e)}")
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def get_queryset(self):
        is_admin = self.request.query_params.get("admin") == "true"
        if is_admin or self.action != 'list':
            return Magazine.objects.all()
        return Magazine.objects.filter(status="published")

    def get_serializer_class(self):
        if self.action == "retrieve":
            return MagazineDetailSerializer
        if self.action == "list" and not self.request.path.startswith('/api/admin/'):
            return MagazineListSerializer
        return MagazineSerializer

    @action(detail=False, methods=["get"], permission_classes=[AllowAny])
    def admin_list(self, request):
        """List all magazines for admin (including drafts)."""
        queryset = Magazine.objects.all().select_related('category').prefetch_related('articles')
        serializer = MagazineSerializer(queryset, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], permission_classes=[IsAdminUser])
    def publish(self, request, pk=None):
        """Publish a magazine."""
        magazine = self.get_object()
        magazine.status = "published"
        magazine.published_at = timezone.now()
        magazine.save(update_fields=['status', 'published_at'])
        return Response({"status": "published"})

    @action(detail=True, methods=["post"], permission_classes=[IsAdminUser])
    def archive(self, request, pk=None):
        """Archive a magazine."""
        magazine = self.get_object()
        magazine.status = "archived"
        magazine.save(update_fields=['status'])
        return Response({"status": "archived"})


class MagazineUploadView(generics.GenericAPIView):
    """Upload and process a new magazine PDF."""
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [AllowAny] # Changed from IsAdminUser for dev

    def post(self, request):
        pdf_file = request.FILES.get("pdf")
        if not pdf_file:
            logger.error("Upload failed: No PDF file provided")
            return Response({"error": "No PDF file provided"}, status=status.HTTP_400_BAD_REQUEST)

        logger.info(f"Processing upload for file: {pdf_file.name} ({pdf_file.size} bytes)")

        if not pdf_file.name.endswith(".pdf"):
            logger.error(f"Upload failed: File {pdf_file.name} is not a PDF")
            return Response({"error": "File must be a PDF"}, status=status.HTTP_400_BAD_REQUEST)

        max_size = (settings.MAX_PDF_SIZE_MB or 100) * 1024 * 1024
        if pdf_file.size > max_size:
            logger.error(f"Upload failed: File {pdf_file.name} exceeds size limit")
            return Response({"error": "File size exceeds limit"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            import tempfile
            from .services.s3_storage import upload_magazine_pdf, upload_cover_image, upload_thumbnail
            
            # Save PDF temporarily to process it
            logger.info("Creating temporary file for processing")
            with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
                for chunk in pdf_file.chunks():
                    tmp.write(chunk)
                temp_path = tmp.name

            # 1. Upload/Save PDF
            logger.info("Uploading PDF to storage")
            pdf_url, pdf_key = upload_magazine_pdf(pdf_file)
            
            # Convert to absolute URL if it's a local path
            if pdf_url and pdf_url.startswith('/'):
                pdf_url = request.build_absolute_uri(pdf_url)
            
            logger.info(f"PDF uploaded successfully: {pdf_url}")

            logger.info("Opening PDF with PyMuPDF")
            doc = fitz.open(temp_path)
            page_count = len(doc)
            file_size = os.path.getsize(temp_path)

            # 2. Extract and Save Cover
            logger.info("Extracting cover and thumbnail")
            pdf_bytes = open(temp_path, "rb").read()
            cover_bytes = extract_cover_from_bytes(pdf_bytes)
            thumbnail_bytes = extract_thumbnail_from_bytes(pdf_bytes)
            
            # Use a temporary slug for naming the images
            temp_slug = f"temp_{uuid.uuid4().hex[:8]}"
            cover_url = upload_cover_image(cover_bytes, temp_slug) if cover_bytes else None
            thumbnail_url = upload_thumbnail(thumbnail_bytes, temp_slug) if thumbnail_bytes else None
            
            # Convert to absolute URLs
            if cover_url and cover_url.startswith('/'):
                cover_url = request.build_absolute_uri(cover_url)
            if thumbnail_url and thumbnail_url.startswith('/'):
                thumbnail_url = request.build_absolute_uri(thumbnail_url)
                
            logger.info(f"Images generated: Cover={cover_url}, Thumbnail={thumbnail_url}")

            first_page_text = doc[0].get_text()
            suggested_title = first_page_text.split("\n")[0][:100].strip() if first_page_text else "Untitled Magazine"

            doc.close()
            os.remove(temp_path)

            return Response({
                "success": True,
                "page_count": page_count,
                "file_size": file_size,
                "pdf_url": pdf_url,
                "cover_url": cover_url,
                "thumbnail_url": thumbnail_url,
                "suggested_title": suggested_title,
                "suggested_articles": []  # Disabled automated extraction
            })

        except Exception as e:
            logger.exception(f"Exception during PDF processing: {str(e)}")
            return Response(
                {"error": f"Failed to process PDF: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


class ImageUploadView(generics.GenericAPIView):
    """Upload an image file and return its URL."""
    parser_classes = [MultiPartParser, FormParser]
    permission_classes = [IsAdminUser]

    def post(self, request):
        image_file = request.FILES.get("image")
        if not image_file:
            return Response({"error": "No image file provided"}, status=status.HTTP_400_BAD_REQUEST)

        # Basic image check
        if not image_file.name.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg')):
            return Response({"error": "File must be an image (PNG, JPG, JPEG, GIF, WEBP, SVG)"}, status=status.HTTP_400_BAD_REQUEST)

        s3_service = get_s3_service()
        url = s3_service.upload_file(image_file, folder="homepage")

        if not url:
            return Response({"error": "Failed to upload image"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        # Convert to absolute URL if local path
        if url.startswith('/'):
            url = request.build_absolute_uri(url)

        return Response({"image_url": url}, status=status.HTTP_200_OK)


class MagazineArticleViewSet(viewsets.ModelViewSet):
    """API endpoint for magazine articles."""
    queryset = MagazineArticle.objects.all()
    serializer_class = MagazineArticleSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        # Admin mode: return ALL articles regardless of magazine status
        is_admin = self.request.query_params.get("admin") == "true"
        
        if is_admin:
            queryset = MagazineArticle.objects.all()
        else:
            queryset = MagazineArticle.objects.filter(magazine__status="published")
        
        # Filtering parameters
        magazine_id = self.request.query_params.get("magazine")
        magazine_slug = self.request.query_params.get("magazine_slug")
        category_slug = self.request.query_params.get("category")
        is_premium = self.request.query_params.get("is_premium")
        is_featured = self.request.query_params.get("is_featured")
        language = self.request.query_params.get("language")
        search = self.request.query_params.get("search")

        if magazine_id:
            queryset = queryset.filter(magazine__id=magazine_id)

        if magazine_slug:
            queryset = queryset.filter(magazine__slug=magazine_slug)
        
        if category_slug:
            queryset = queryset.filter(magazine__category__slug=category_slug)
            
        if is_premium is not None:
            queryset = queryset.filter(is_premium=is_premium.lower() == 'true')
            
        if is_featured is not None:
            queryset = queryset.filter(is_featured=is_featured.lower() == 'true')

        if language:
            lang_query = Q(**{f"title__{language}__isnull": False}) & ~Q(**{f"title__{language}": ""})
            queryset = queryset.filter(lang_query)

        if search:
            search_query = (
                Q(title__en__icontains=search) | 
                Q(title__te__icontains=search) | 
                Q(title__hi__icontains=search) |
                Q(excerpt__en__icontains=search) |
                Q(excerpt__te__icontains=search) |
                Q(excerpt__hi__icontains=search)
            )
            queryset = queryset.filter(search_query)

        return queryset.select_related('magazine').prefetch_related('media').order_by('-id')

    @action(detail=False, methods=["get"])
    def featured(self, request):
        """Get featured articles."""
        articles = self.get_queryset().filter(is_featured=True)[:10]
        serializer = self.get_serializer(articles, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["post"], permission_classes=[IsAdminUser])
    def read(self, request, pk=None):
        """Record article read and check quota."""
        article = self.get_object()
        user = request.user

        if not user.is_authenticated:
            return Response({"error": "Authentication required"}, status=status.HTTP_401_UNAUTHORIZED)

        result = check_article_access_with_quota(user, article)

        if result[0]:
            record_read(user, article)
            return Response({"status": "read_recorded", "has_access": True})
        else:
            return Response({
                "status": "access_denied",
                "has_access": False,
                "access_level": result[1]
            }, status=status.HTTP_403_FORBIDDEN)


class SubscriptionPlanViewSet(viewsets.ModelViewSet):
    """API endpoint for subscription plans (public)."""
    queryset = SubscriptionPlan.objects.filter(is_active=True)
    serializer_class = SubscriptionPlanSerializer
    permission_classes = [AllowAny]


class UserSubscriptionView(generics.ListAPIView):
    """API endpoint for user's subscriptions."""
    serializer_class = UserSubscriptionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserSubscription.objects.filter(user=self.request.user).select_related('plan')


class UserReadingStatsView(generics.RetrieveAPIView):
    """Get user's reading statistics."""
    serializer_class = ReadingStatsSerializer
    permission_classes = [IsAuthenticated]

    def retrieve(self, request):
        stats = check_reading_quota(request.user)
        serializer = self.get_serializer(stats)
        return Response(serializer.data)


class UserReadingHistoryView(generics.ListAPIView):
    """Get user's reading history."""
    permission_classes = [IsAuthenticated]

    def list(self, request):
        limit = int(request.query_params.get("limit", 20))
        history = get_reading_history(request.user, limit)
        return Response(history)


# Health check endpoint
@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    return Response({
        "status": "healthy",
        "message": "Truth API is running",
        "timestamp": timezone.now().isoformat()
    })


# Magazine detail with access control
@api_view(["GET"])
@permission_classes([AllowAny])
def magazine_detail(request, slug):
    try:
        magazine = Magazine.objects.get(slug=slug, status="published")
        serializer = MagazineDetailSerializer(magazine)

        response_data = serializer.data
        device_id = request.headers.get("X-Device-Id") or request.COOKIES.get("device_id")
        access_service = AccessControlService(request.user, device_id)
        has_access, access_level, preview_pages = access_service.can_read_magazine(magazine)

        response_data["has_access"] = has_access
        response_data["access_level"] = access_level
        response_data["preview_page_count"] = preview_pages

        return Response(response_data)
    except Magazine.DoesNotExist:
        return Response(
            {"error": "Magazine not found"},
            status=status.HTTP_404_NOT_FOUND
        )


# Article detail with access control
@api_view(["GET"])
@permission_classes([AllowAny])
def article_detail(request, article_id):
    try:
        article = MagazineArticle.objects.select_related("magazine").get(id=article_id)
        serializer = MagazineArticleSerializer(article, context={'request': request})

        response_data = serializer.data
        device_id = request.headers.get("X-Device-Id") or request.COOKIES.get("device_id")
        access_service = AccessControlService(request.user, device_id)
        has_access, access_level, preview_pages = access_service.can_read_article_with_quota(article)

        response_data["has_access"] = has_access
        response_data["access_level"] = access_level
        response_data["preview_page_count"] = preview_pages

        return Response(response_data)
    except MagazineArticle.DoesNotExist:
        return Response(
            {"error": "Article not found"},
            status=status.HTTP_404_NOT_FOUND
        )


# PDF download with signed URL
@api_view(["GET"])
@permission_classes([AllowAny])
def magazine_pdf(request, slug):
    """Get PDF download URL with access check."""
    try:
        magazine = Magazine.objects.get(slug=slug, status="published")

        if not magazine.pdf_url:
            return Response({"error": "PDF not available"}, status=status.HTTP_404_NOT_FOUND)

        device_id = request.headers.get("X-Device-Id") or request.COOKIES.get("device_id")
        access_service = AccessControlService(request.user, device_id)
        has_access, _, _ = access_service.can_read_magazine(magazine)

        if not has_access:
            return Response(
                {"error": "Subscription required to download PDF"},
                status=status.HTTP_403_FORBIDDEN
            )
            
        # Track magazine read
        if not request.user.is_authenticated and device_id:
            from users.models import DeviceQuota
            quota, _ = DeviceQuota.objects.get_or_create(device_id=device_id)
            quota.magazines_read += 1
            quota.save(update_fields=['magazines_read', 'updated_at'])

        # Generate signed URL
        s3_service = get_s3_service()
        # For S3 signed URLs, we need the key from the URL
        # This is a simplified version - in production, store the key separately
        signed_url = s3_service.generate_presigned_url(f"magazines/{magazine.slug}.pdf")

        return Response({
            "pdf_url": signed_url or magazine.pdf_url,
            "expires_in": 3600
        })
    except Magazine.DoesNotExist:
        return Response(
            {"error": "Magazine not found"},
            status=status.HTTP_404_NOT_FOUND
        )


# YouTube validation endpoint
@api_view(["POST"])
@permission_classes([AllowAny])
def validate_youtube(request):
    """Validate a YouTube video URL or ID."""
    from .services.youtube_service import validate_youtube_url, extract_video_id

    url_or_id = request.data.get("url") or request.data.get("video_id")
    if not url_or_id:
        return Response({"error": "URL or video ID required"}, status=status.HTTP_400_BAD_REQUEST)

    result = validate_youtube_url(url_or_id) if "/" in url_or_id else validate_youtube_url(f"https://youtube.com/watch?v={url_or_id}")

    return Response({
        "is_valid": result.is_valid,
        "video_id": result.video_id,
        "title": result.title,
        "thumbnail_url": result.thumbnail_url,
        "embeddable": result.embeddable,
        "error": result.error
    })


# SEO endpoints
def robots_txt(request):
    """robots.txt endpoint."""
    return robots_txt_view(request)


def sitemap(request, sitemap_type="main"):
    """Sitemap endpoint."""
    return sitemap_view(request, sitemap_type)


class DashboardStatsView(generics.GenericAPIView):
    """API endpoint for admin dashboard statistics."""
    permission_classes = [AllowAny] # Changed from IsAdminUser for dev

    def get(self, request):
        total_magazines = Magazine.objects.count()
        total_articles = MagazineArticle.objects.count()
        active_subscribers = UserSubscription.objects.filter(status="active").values('user').distinct().count()
        
        # Mocking monthly revenue since Stripe is excluded
        monthly_revenue = 2450

        # Recent magazines (last 5)
        recent_magazines_qs = Magazine.objects.all().order_by('-created_at')[:5]
        recent_magazines = []
        for mag in recent_magazines_qs:
            title = mag.title.get("en", "Untitled") if isinstance(mag.title, dict) else mag.title
            recent_magazines.append({
                "id": str(mag.id),
                "title": title,
                "status": mag.status,
                "articles": mag.articles.count()
            })

        return Response({
            "stats": [
                { "name": "Total Magazines", "value": str(total_magazines), "change": "+0 this month" },
                { "name": "Total Articles", "value": str(total_articles), "change": "+0 this month" },
                { "name": "Active Subscribers", "value": str(active_subscribers), "change": "+0 this month" },
                { "name": "Monthly Revenue", "value": f"${monthly_revenue}", "change": "+0%" },
            ],
            "recentMagazines": recent_magazines
        })


class CreateCheckoutSessionView(generics.GenericAPIView):
    """Create a checkout session (mock implementation for subscription updates)."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        from datetime import timedelta
        
        plan_id = request.data.get("plan_id")
        billing_cycle = request.data.get("billing_cycle", "monthly")
        success_url = request.data.get("success_url", "/account?payment=success")
        cancel_url = request.data.get("cancel_url", "/plans?payment=cancelled")

        if not plan_id:
            return Response({"error": "Plan ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            plan = SubscriptionPlan.objects.get(id=plan_id)
        except SubscriptionPlan.DoesNotExist:
            return Response({"error": "Plan not found"}, status=status.HTTP_404_NOT_FOUND)

        # Deactivate all active subscriptions of the user
        UserSubscription.objects.filter(user=request.user, status="active").update(status="expired")

        # Determine billing duration
        if plan.tier_level == 3:  # Lifetime
            days = 5475  # 15 years
        elif billing_cycle == "yearly" or plan.duration_days == 365:
            days = 365
        else:
            days = 30

        # Create new subscription
        subscription = UserSubscription.objects.create(
            user=request.user,
            plan=plan,
            status="active",
            end_date=timezone.now() + timedelta(days=days),
            auto_renew=True
        )

        return Response({
            "id": f"mock_session_{uuid.uuid4().hex[:12]}",
            "url": success_url
        }, status=status.HTTP_200_OK)


@method_decorator(ensure_csrf_cookie, name='dispatch')
class HomepageSectionViewSet(viewsets.ModelViewSet):
    """API endpoint for homepage sections."""
    queryset = HomepageSection.objects.all()
    serializer_class = HomepageSectionSerializer

    def get_permissions(self):
        # AllowAny for list/retrieve, IsAdminUser for all modifying actions (create, update, delete, reorder)
        if self.action in ["list", "retrieve"]:
            permission_classes = [AllowAny]
        else:
            permission_classes = [IsAdminUser]
        return [permission() for permission in permission_classes]

    def get_queryset(self):
        is_admin = self.request.query_params.get("admin") == "true" and self.request.user and self.request.user.is_staff
        if is_admin:
            return HomepageSection.objects.all()
        return HomepageSection.objects.filter(is_active=True)

    @action(detail=False, methods=["post"])
    def reorder(self, request):
        """Reorder homepage sections. Expects a list of {id: uuid, sort_order: int}."""
        orders = request.data.get("orders", [])
        if not isinstance(orders, list):
            return Response({"error": "Expected a list of orders"}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            for item in orders:
                section_id = item.get("id")
                sort_order = item.get("sort_order")
                if section_id is not None and sort_order is not None:
                    HomepageSection.objects.filter(id=section_id).update(sort_order=sort_order)
            return Response({"status": "reordered"})
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class UserAdminViewSet(viewsets.ModelViewSet):
    """Admin endpoint for listing, inspecting, and managing users."""
    queryset = User.objects.all().select_related('profile').prefetch_related('subscriptions__plan')
    serializer_class = UserAdminSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = User.objects.all().select_related('profile').prefetch_related('subscriptions__plan')
        search = self.request.query_params.get("search")
        status_param = self.request.query_params.get("status")
        plan_param = self.request.query_params.get("plan")

        if search:
            queryset = queryset.filter(Q(username__icontains=search) | Q(email__icontains=search))
        
        if status_param:
            if status_param == "active":
                queryset = queryset.filter(is_active=True)
            elif status_param == "suspended":
                queryset = queryset.filter(is_active=False)

        if plan_param:
            queryset = queryset.filter(subscriptions__plan__id=plan_param, subscriptions__status="active")

        return queryset.order_by('-date_joined')

    @action(detail=True, methods=["post"])
    def toggle_status(self, request, pk=None):
        """Toggle user's active/suspended status."""
        user = self.get_object()
        user.is_active = not user.is_active
        user.save(update_fields=['is_active'])
        return Response({"is_active": user.is_active})

    @action(detail=True, methods=["post"])
    def assign_subscription(self, request, pk=None):
        """Manually grant or modify a user's subscription."""
        user = self.get_object()
        plan_id = request.data.get("plan_id")
        end_date_str = request.data.get("end_date")
        notes = request.data.get("notes", "")

        if not plan_id:
            return Response({"error": "Plan ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
             plan = SubscriptionPlan.objects.get(id=plan_id)
        except SubscriptionPlan.DoesNotExist:
             return Response({"error": "Plan not found"}, status=status.HTTP_404_NOT_FOUND)

        # Get current plan for audit history
        old_sub = UserSubscription.objects.filter(user=user, status="active").first()
        old_plan_name = old_sub.plan.name.get("en", "None") if old_sub else "None"

        # Expire current active plan
        UserSubscription.objects.filter(user=user, status="active").update(status="expired")

        # Parse end date
        end_date = None
        if end_date_str:
            try:
                from django.utils.dateparse import parse_datetime
                end_date = parse_datetime(end_date_str)
            except Exception:
                pass

        # Create new subscription
        new_sub = UserSubscription.objects.create(
            user=user,
            plan=plan,
            status="active",
            end_date=end_date,
            auto_renew=True
        )

        # Write to audit log
        SubscriptionAuditLog.objects.create(
            user=user,
            admin=request.user if request.user.is_authenticated else None,
            plan=plan,
            action="grant" if old_plan_name == "None" else "update",
            old_plan_name=old_plan_name,
            new_plan_name=plan.name.get("en", ""),
            end_date=end_date,
            notes=notes
        )

        return Response({
            "status": "success",
            "subscription": {
                "id": str(new_sub.id),
                "plan_name": plan.name.get("en", ""),
                "end_date": new_sub.end_date.isoformat() if new_sub.end_date else None
            }
        })

    @action(detail=True, methods=["get"])
    def audit_logs(self, request, pk=None):
        """List subscription manual modifications for a user."""
        user = self.get_object()
        logs = SubscriptionAuditLog.objects.filter(user=user).order_by("-timestamp")
        serializer = SubscriptionAuditLogSerializer(logs, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=["get"])
    def activity_logs(self, request, pk=None):
        """List detailed interactions for a user."""
        user = self.get_object()
        logs = UserActivityLog.objects.filter(user=user).order_by("-timestamp")[:100]
        serializer = UserActivityLogSerializer(logs, many=True)
        return Response(serializer.data)


# Tracking Endpoint Handlers
@api_view(["POST"])
@permission_classes([AllowAny])
def track_article_read(request):
    """Logs an article read event and increments stats."""
    article_id = request.data.get("article_id")
    device_id = request.headers.get("X-Device-Id") or request.COOKIES.get("device_id")

    if not article_id:
        return Response({"error": "article_id is required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        article = MagazineArticle.objects.get(id=article_id)
    except MagazineArticle.DoesNotExist:
        return Response({"error": "Article not found"}, status=status.HTTP_404_NOT_FOUND)

    # Record in activity log
    UserActivityLog.objects.create(
        user=request.user if request.user.is_authenticated else None,
        device_id=device_id,
        activity_type="article_read",
        object_id=str(article.id),
        details={"title": article.title.get("en", "Untitled Article")}
    )

    if request.user.is_authenticated:
        # Increment profile counter
        profile = request.user.profile
        profile.total_articles_read += 1
        profile.save(update_fields=["total_articles_read"])

    # Update subscription/device reading quota
    from .services.access_control import record_read
    record_read(request.user, article, device_id)

    return Response({"status": "recorded"})


@api_view(["POST"])
@permission_classes([AllowAny])
def track_pdf_page_view(request):
    """Logs a PDF page view event."""
    magazine_id = request.data.get("magazine_id")
    page_number = request.data.get("page_number")
    device_id = request.headers.get("X-Device-Id") or request.COOKIES.get("device_id")

    if not magazine_id or page_number is None:
        return Response({"error": "magazine_id and page_number are required"}, status=status.HTTP_400_BAD_REQUEST)

    try:
        magazine = Magazine.objects.get(id=magazine_id)
    except Magazine.DoesNotExist:
        return Response({"error": "Magazine not found"}, status=status.HTTP_404_NOT_FOUND)

    # Record in activity log
    UserActivityLog.objects.create(
        user=request.user if request.user.is_authenticated else None,
        device_id=device_id,
        activity_type="pdf_page_view",
        object_id=str(magazine.id),
        details={
            "title": magazine.title.get("en", "Untitled Magazine"),
            "page_number": int(page_number)
        }
    )

    if request.user.is_authenticated:
        # Increment profile counter
        profile = request.user.profile
        profile.total_pdf_pages_read += 1
        profile.save(update_fields=["total_pdf_pages_read"])

    return Response({"status": "recorded"})


@api_view(["POST"])
@permission_classes([AllowAny])
def track_video_view(request):
    """Logs a video watched event."""
    video_id = request.data.get("video_id")
    article_id = request.data.get("article_id")
    title = request.data.get("title", "YouTube Video")
    device_id = request.headers.get("X-Device-Id") or request.COOKIES.get("device_id")

    if not video_id:
        return Response({"error": "video_id is required"}, status=status.HTTP_400_BAD_REQUEST)

    # Record in activity log
    UserActivityLog.objects.create(
        user=request.user if request.user.is_authenticated else None,
        device_id=device_id,
        activity_type="video_view",
        object_id=str(video_id),
        details={
            "title": title,
            "article_id": article_id
        }
    )

    if request.user.is_authenticated:
        # Increment profile counter
        profile = request.user.profile
        profile.total_videos_watched += 1
        profile.save(update_fields=["total_videos_watched"])
    elif device_id:
        from users.models import DeviceQuota
        quota, _ = DeviceQuota.objects.get_or_create(device_id=device_id)
        quota.videos_watched += 1
        quota.save(update_fields=['videos_watched', 'updated_at'])

    return Response({"status": "recorded"})


@api_view(["POST"])
@permission_classes([IsAdminUser])
def prune_activity_logs(request):
    """Prunes activity logs older than 30 days."""
    from datetime import timedelta
    cutoff = timezone.now() - timedelta(days=30)
    deleted_count, _ = UserActivityLog.objects.filter(timestamp__lt=cutoff).delete()
    return Response({"status": "success", "deleted_count": deleted_count})




