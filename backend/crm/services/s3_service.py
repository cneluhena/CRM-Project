import boto3
from django.conf import settings


def upload_logo_to_s3(file_obj, filename: str) -> str:
    """
    Upload a file to S3 and return the object key.
    Uses environment-based credentials — never hardcoded.
    """
    s3 = boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_S3_REGION_NAME,
    )
    key = f"logos/{filename}"
    s3.upload_fileobj(
        file_obj,
        settings.AWS_STORAGE_BUCKET_NAME,
        key,
        ExtraArgs={"ContentType": file_obj.content_type},
    )
    return key


def generate_presigned_url(key: str, expiry: int = 3600) -> str:
    """
    Generate a pre-signed URL for private S3 objects.
    Bucket is private; access via signed URLs only.
    """
    s3 = boto3.client(
        "s3",
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
        region_name=settings.AWS_S3_REGION_NAME,
    )
    return s3.generate_presigned_url(
        "get_object",
        Params={"Bucket": settings.AWS_STORAGE_BUCKET_NAME, "Key": key},
        ExpiresIn=expiry,
    )
