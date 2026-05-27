"""
Plan Feature Management API
CRUD operations for plan features and access control.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from django.db.models import ProtectedError
from subscriptions.models import SubscriptionPlan, PlanFeature, PlanMagazineAccess, PlanArticleAccess
from magazines.models import Magazine, MagazineArticle
from api.serializers import (
    SubscriptionPlanSerializer, PlanFeatureSerializer,
    PlanMagazineAccessSerializer, PlanArticleAccessSerializer
)


class PlanFeatureViewSet(viewsets.ModelViewSet):
    """API viewset for managing plan features."""
    queryset = PlanFeature.objects.all()
    serializer_class = PlanFeatureSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = PlanFeature.objects.all()
        plan_id = self.request.query_params.get('plan')
        if plan_id:
            queryset = queryset.filter(plan_id=plan_id)
        return queryset.select_related('plan')

    def perform_create(self, serializer):
        serializer.save()

    @action(detail=False, methods=['post'])
    def bulk_create(self, request):
        """Bulk create features for a plan."""
        plan_id = request.data.get('plan')
        features = request.data.get('features', [])

        if not plan_id:
            return Response({"error": "Plan ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            plan = SubscriptionPlan.objects.get(id=plan_id)
        except SubscriptionPlan.DoesNotExist:
            return Response({"error": "Plan not found"}, status=status.HTTP_404_NOT_FOUND)

        created = []
        for feature in features:
            obj, _ = PlanFeature.objects.update_or_create(
                plan=plan,
                feature_key=feature.get('feature_key'),
                defaults={
                    'feature_value': feature.get('feature_value'),
                    'display_name': feature.get('display_name'),
                    'display_description': feature.get('display_description'),
                }
            )
            created.append(obj)

        serializer = self.get_serializer(created, many=True)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class PlanMagazineAccessViewSet(viewsets.ModelViewSet):
    """API viewset for magazine access overrides."""
    queryset = PlanMagazineAccess.objects.all()
    serializer_class = PlanMagazineAccessSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = PlanMagazineAccess.objects.all()
        plan_id = self.request.query_params.get('plan')
        magazine_id = self.request.query_params.get('magazine')

        if plan_id:
            queryset = queryset.filter(plan_id=plan_id)
        if magazine_id:
            queryset = queryset.filter(magazine_id=magazine_id)

        return queryset.select_related('plan', 'magazine')

    @action(detail=False, methods=['get'])
    def check_access(self, request):
        """Check access level for a plan and magazine."""
        plan_id = request.query_params.get('plan')
        magazine_id = request.query_params.get('magazine')

        if not plan_id or not magazine_id:
            return Response({"error": "plan and magazine IDs required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            access = PlanMagazineAccess.objects.get(plan_id=plan_id, magazine_id=magazine_id)
            return Response({
                "access_level": access.access_level,
                "preview_page_count": access.preview_page_count,
            })
        except PlanMagazineAccess.DoesNotExist:
            return Response({
                "access_level": "default",
                "preview_page_count": 2,
            })


class PlanArticleAccessViewSet(viewsets.ModelViewSet):
    """API viewset for article access overrides."""
    queryset = PlanArticleAccess.objects.all()
    serializer_class = PlanArticleAccessSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = PlanArticleAccess.objects.all()
        plan_id = self.request.query_params.get('plan')
        article_id = self.request.query_params.get('article')

        if plan_id:
            queryset = queryset.filter(plan_id=plan_id)
        if article_id:
            queryset = queryset.filter(article_id=article_id)

        return queryset.select_related('plan', 'article')


class SubscriptionPlanAdminViewSet(viewsets.ModelViewSet):
    """Admin viewset for subscription plans."""
    queryset = SubscriptionPlan.objects.all()
    serializer_class = SubscriptionPlanSerializer
    permission_classes = [IsAdminUser]

    def get_queryset(self):
        queryset = SubscriptionPlan.objects.all()
        is_active = self.request.query_params.get('is_active')

        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')

        return queryset.prefetch_related('features')

    def destroy(self, request, *args, **kwargs):
        try:
            instance = self.get_object()
            self.perform_destroy(instance)
            return Response(status=status.HTTP_204_NO_CONTENT)
        except ProtectedError:
            return Response(
                {"detail": "Cannot delete this plan because there are users currently subscribed to it."},
                status=status.HTTP_400_BAD_REQUEST
            )

    @action(detail=True, methods=['get'])
    def features(self, request, pk=None):
        """Get all features for a plan."""
        plan = self.get_object()
        features = plan.features.all()
        serializer = PlanFeatureSerializer(features, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def magazine_access(self, request, pk=None):
        """Get all magazine access rules for a plan."""
        plan = self.get_object()
        access_rules = plan.magazine_access.all()
        serializer = PlanMagazineAccessSerializer(access_rules, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['get'])
    def article_access(self, request, pk=None):
        """Get all article access rules for a plan."""
        plan = self.get_object()
        access_rules = plan.article_access.all()
        serializer = PlanArticleAccessSerializer(access_rules, many=True)
        return Response(serializer.data)
