from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views
from .services.auth_service import RegisterView, LoginView, LogoutView, PasswordResetRequestView
from .services.plan_service import (
    PlanFeatureViewSet, PlanMagazineAccessViewSet,
    PlanArticleAccessViewSet, SubscriptionPlanAdminViewSet
)

router = DefaultRouter()
router.register(r"categories", views.CategoryViewSet)
router.register(r"magazines", views.MagazineViewSet)
router.register(r"articles", views.MagazineArticleViewSet)
router.register(r"plans", views.SubscriptionPlanViewSet)
router.register(r"homepage-sections", views.HomepageSectionViewSet)
router.register(r"videos", views.YouTubeVideoViewSet)

# Admin endpoints
router.register(r"admin/plans", SubscriptionPlanAdminViewSet, basename="admin-plans")
router.register(r"admin/plan-features", PlanFeatureViewSet, basename="plan-features")
router.register(r"admin/magazine-access", PlanMagazineAccessViewSet, basename="magazine-access")
router.register(r"admin/article-access", PlanArticleAccessViewSet, basename="article-access")
router.register(r"admin/users", views.UserAdminViewSet, basename="admin-users")

urlpatterns = [
    path("", include(router.urls)),

    # Admin Dashboard
    path("admin/dashboard/", views.DashboardStatsView.as_view(), name="admin-dashboard"),
    path("admin/upload-image/", views.ImageUploadView.as_view(), name="admin-upload-image"),

    # Health check
    path("health/", views.health_check, name="health-check"),

    # Magazine endpoints
    path("magazine/upload/", views.MagazineUploadView.as_view(), name="magazine-upload"),
    path("magazine/<slug:slug>/", views.magazine_detail, name="magazine-detail"),
    path("magazine/<slug:slug>/pdf/", views.magazine_pdf, name="magazine-pdf"),

    # Article endpoints
    path("article/<uuid:article_id>/", views.article_detail, name="article-detail"),

    # User subscription endpoints
    path("my-subscriptions/", views.UserSubscriptionView.as_view(), name="my-subscriptions"),
    path("my-reading-stats/", views.UserReadingStatsView.as_view(), name="my-reading-stats"),
    path("my-reading-history/", views.UserReadingHistoryView.as_view(), name="my-reading-history"),
    path("payments/create-checkout-session/", views.CreateCheckoutSessionView.as_view(), name="create-checkout-session"),

    # Auth endpoints
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/login/", LoginView.as_view(), name="auth-login"),
    path("auth/logout/", LogoutView.as_view(), name="auth-logout"),
    path("auth/password-reset/", PasswordResetRequestView.as_view(), name="password-reset"),

    # Utility endpoints
    path("validate-youtube/", views.validate_youtube, name="validate-youtube"),

    # Tracking endpoints
    path("tracking/article-read/", views.track_article_read, name="track-article-read"),
    path("tracking/pdf-page-view/", views.track_pdf_page_view, name="track-pdf-page-view"),
    path("tracking/video-view/", views.track_video_view, name="track-video-view"),
    path("admin/prune-activity-logs/", views.prune_activity_logs, name="admin-prune-activity-logs"),
]
