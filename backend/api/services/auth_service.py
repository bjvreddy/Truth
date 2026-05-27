"""
User Authentication Service
Handles user registration, login, and session management.
"""

import uuid
from datetime import timedelta
from django.contrib.auth.models import User
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils import timezone
from django.conf import settings
from rest_framework import status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView
from rest_framework.serializers import Serializer, CharField, EmailField
from users.models import UserProfile


from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie

class RegisterSerializer(Serializer):
    """Serializer for user registration."""
    email = EmailField()
    username = CharField(min_length=3, max_length=150)
    password = CharField(min_length=8, write_only=True)
    first_name = CharField(required=False, max_length=150)
    last_name = CharField(required=False, max_length=150)


class LoginSerializer(Serializer):
    """Serializer for user login."""
    username = CharField()
    password = CharField(write_only=True)


class AuthService:
    """Service for authentication operations."""

    @staticmethod
    def register_user(email: str, username: str, password: str,
                      first_name: str = "", last_name: str = "") -> tuple:
        """
        Register a new user.
        Returns (user, error_message).
        """
        # Check if email already exists
        if User.objects.filter(email=email).exists():
            return None, "Email already registered"

        # Check if username already exists
        if User.objects.filter(username=username).exists():
            return None, "Username already taken"

        # Create user
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name
        )

        # Profile is automatically created by post_save signal

        return user, None

    @staticmethod
    def authenticate_user(username: str, password: str) -> User:
        """Authenticate user with username/email and password."""
        # Support login with email
        if '@' in username:
            try:
                user_obj = User.objects.get(email=username)
                username = user_obj.username
            except User.DoesNotExist:
                pass

        return authenticate(username=username, password=password)

    @staticmethod
    def login_user(request, user: User) -> bool:
        """Log in user and create session."""
        login(request, user)
        return True

    @staticmethod
    def logout_user(request) -> None:
        """Log out user and destroy session."""
        logout(request)

    @staticmethod
    def generate_password_reset_token(user: User) -> str:
        """Generate password reset token."""
        return default_token_generator.make_token(user)

    @staticmethod
    def send_password_reset_email(user: User, reset_url: str) -> bool:
        """Send password reset email."""
        try:
            send_mail(
                subject="Password Reset - Truth Magazine",
                message=f"Click the link to reset your password: {reset_url}",
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=True,
            )
            return True
        except Exception:
            return False

    @staticmethod
    def get_or_create_social_user(provider: str, uid: str,
                                   email: str = "", username: str = "",
                                   first_name: str = "", last_name: str = "") -> User:
        """
        Get or create a user from social auth.
        Returns existing user or creates new one.
        """
        # Try to find by social uid
        profile = UserProfile.objects.filter(social_uid=uid, social_provider=provider).first()
        if profile:
            return profile.user

        # Try to find by email
        if email:
            try:
                return User.objects.get(email=email)
            except User.DoesNotExist:
                pass

        # Create new user
        if not username:
            username = f"{provider}_{uid[:8]}"

        user = User.objects.create_user(
            username=username,
            email=email or f"{username}@placeholder.local",
            first_name=first_name,
            last_name=last_name
        )

        # Update the automatically created profile
        user.profile.social_provider = provider
        user.profile.social_uid = uid
        user.profile.save()

        return user


class RegisterView(APIView):
    """API view for user registration."""
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user, error = AuthService.register_user(
            email=serializer.validated_data['email'],
            username=serializer.validated_data['username'],
            password=serializer.validated_data['password'],
            first_name=serializer.validated_data.get('first_name', ''),
            last_name=serializer.validated_data.get('last_name', ''),
        )

        if error:
            return Response({"error": error}, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            "id": str(user.id),
            "username": user.username,
            "email": user.email,
        }, status=status.HTTP_201_CREATED)


@method_decorator(ensure_csrf_cookie, name='dispatch')
class LoginView(APIView):
    """API view for user login."""
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        user = AuthService.authenticate_user(
            username=serializer.validated_data['username'],
            password=serializer.validated_data['password'],
        )

        if user is None:
            return Response(
                {"error": "Invalid credentials"},
                status=status.HTTP_401_UNAUTHORIZED
            )

        AuthService.login_user(request, user)

        return Response({
            "id": str(user.id),
            "username": user.username,
            "email": user.email,
        })


class LogoutView(APIView):
    """API view for user logout."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        AuthService.logout_user(request)
        return Response({"message": "Logged out successfully"})


class PasswordResetRequestView(APIView):
    """API view for requesting password reset."""
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({"error": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(email=email)
            token = AuthService.generate_password_reset_token(user)
            # In production, send actual email with reset link
            # For now, just return the token for testing
            return Response({
                "message": "Password reset email sent",
                "token": token  # Remove in production
            })
        except User.DoesNotExist:
            # Don't reveal if email exists
            return Response({"message": "If the email exists, a reset link was sent"})


# Singleton auth service instance
def get_auth_service() -> AuthService:
    return AuthService()
