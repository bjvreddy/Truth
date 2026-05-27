"""
S3 Storage Service for file uploads and signed URL generation.
"""

import os
import uuid
import boto3
from botocore.exceptions import ClientError
from django.conf import settings
from django.core.files.uploadedfile import UploadedFile
from typing import Optional, Tuple
import logging

logger = logging.getLogger(__name__)


class S3Service:
    """Service for AWS S3 operations."""

    def __init__(self):
        self.enabled = bool(settings.AWS_ACCESS_KEY_ID and settings.AWS_SECRET_ACCESS_KEY)

        if self.enabled:
            self.s3_client = boto3.client(
                's3',
                aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
                aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
                region_name=settings.AWS_S3_REGION_NAME
            )
            self.bucket_name = settings.AWS_STORAGE_BUCKET_NAME
        else:
            self.s3_client = None
            self.bucket_name = None

    def upload_file(self, file: UploadedFile, folder: str = "uploads") -> Optional[str]:
        """
        Upload a file to S3.
        Returns the S3 URL of the uploaded file.
        """
        if not self.enabled:
            logger.warning("S3 not configured, saving to local storage")
            return self._save_locally(file, folder)

        try:
            # Generate unique filename
            ext = os.path.splitext(file.name)[1]
            filename = f"{folder}/{uuid.uuid4()}{ext}"

            # Determine content type
            content_type = file.content_type or 'application/octet-stream'

            # Upload to S3
            self.s3_client.upload_fileobj(
                file,
                self.bucket_name,
                filename,
                ExtraArgs={
                    'ContentType': content_type,
                    'ACL': 'private'
                }
            )

            # Return the URL
            url = f"https://{self.bucket_name}.s3.{settings.AWS_S3_REGION_NAME}.amazonaws.com/{filename}"
            logger.info(f"Uploaded {filename} to S3")
            return url

        except ClientError as e:
            logger.error(f"Failed to upload to S3: {e}")
            return None

    def upload_bytes(self, content: bytes, filename: str, folder: str = "uploads", content_type: str = "image/png") -> Optional[str]:
        """
        Upload bytes content to S3.
        Returns the S3 URL of the uploaded file.
        """
        if not self.enabled:
            logger.warning("S3 not configured, saving bytes to local storage")
            return self._save_bytes_locally(content, filename, folder)

        try:
            full_path = f"{folder}/{filename}"

            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=full_path,
                Body=content,
                ContentType=content_type,
                ACL='private'
            )

            url = f"https://{self.bucket_name}.s3.{settings.AWS_S3_REGION_NAME}.amazonaws.com/{full_path}"
            return url

        except ClientError as e:
            logger.error(f"Failed to upload bytes to S3: {e}")
            return None

    def generate_presigned_url(self, key: str, expiration: int = 3600) -> Optional[str]:
        """
        Generate a presigned URL for downloading a file.
        Default expiration is 1 hour.
        """
        if not self.enabled:
            return None

        try:
            url = self.s3_client.generate_presigned_url(
                'get_object',
                Params={'Bucket': self.bucket_name, 'Key': key},
                ExpiresIn=expiration
            )
            return url
        except ClientError as e:
            logger.error(f"Failed to generate presigned URL: {e}")
            return None

    def delete_file(self, key: str) -> bool:
        """Delete a file from S3."""
        if not self.enabled:
            return False

        try:
            self.s3_client.delete_object(
                Bucket=self.bucket_name,
                Key=key
            )
            return True
        except ClientError as e:
            logger.error(f"Failed to delete from S3: {e}")
            return False

    def _save_locally(self, file: UploadedFile, folder: str) -> str:
        """Fallback to local storage when S3 is not configured."""
        local_path = os.path.join(settings.MEDIA_ROOT, folder)
        os.makedirs(local_path, exist_ok=True)

        ext = os.path.splitext(file.name)[1]
        filename = f"{uuid.uuid4()}{ext}"
        full_path = os.path.join(local_path, filename)

        with open(full_path, 'wb') as f:
            for chunk in file.chunks():
                f.write(chunk)

        return f"{settings.MEDIA_URL}{folder}/{filename}"

    def _save_bytes_locally(self, content: bytes, filename: str, folder: str) -> str:
        """Fallback to local storage for bytes content."""
        local_path = os.path.join(settings.MEDIA_ROOT, folder)
        os.makedirs(local_path, exist_ok=True)

        full_path = os.path.join(local_path, filename)
        with open(full_path, 'wb') as f:
            f.write(content)

        return f"{settings.MEDIA_URL}{folder}/{filename}"


# Singleton instance
_s3_service = None

def get_s3_service() -> S3Service:
    """Get or create the S3 service singleton."""
    global _s3_service
    if _s3_service is None:
        _s3_service = S3Service()
    return _s3_service


def upload_magazine_pdf(pdf_file: UploadedFile) -> Tuple[Optional[str], Optional[str]]:
    """
    Upload a magazine PDF and return (url, key).
    """
    service = get_s3_service()
    url = service.upload_file(pdf_file, folder="magazines")

    # For local storage, url will be /media/magazines/uuid.pdf
    # For S3, url will be https://...
    if url and url.startswith(settings.MEDIA_URL):
        key = url.replace(settings.MEDIA_URL, "")
    else:
        # Simplified key extraction
        key = url.split('.com/')[-1] if url else None

    return url, key


def upload_cover_image(image_bytes: bytes, magazine_slug: str) -> Optional[str]:
    """
    Upload a cover image for a magazine.
    """
    service = get_s3_service()
    filename = f"{magazine_slug}_cover.png"

    return service.upload_bytes(image_bytes, filename, folder="covers", content_type="image/png")


def upload_thumbnail(image_bytes: bytes, magazine_slug: str) -> Optional[str]:
    """
    Upload a thumbnail image for a magazine.
    """
    service = get_s3_service()
    filename = f"{magazine_slug}_thumb.png"

    return service.upload_bytes(image_bytes, filename, folder="thumbnails", content_type="image/png")


def get_pdf_download_url(key: str, expiration: int = 3600) -> Optional[str]:
    """
    Get a presigned URL for downloading a PDF.
    """
    service = get_s3_service()
    return service.generate_presigned_url(key, expiration)
