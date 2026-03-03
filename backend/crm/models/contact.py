import uuid
import re
from django.db import models
from django.core.exceptions import ValidationError


def validate_phone(value):
    if value and not re.fullmatch(r"\d{8,15}", value):
        raise ValidationError("Phone must be 8–15 digits.")


class Contact(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey(
        "crm.Organization",
        on_delete=models.CASCADE,
        related_name="contacts",
    )
    company = models.ForeignKey(
        "crm.Company",
        on_delete=models.CASCADE,
        related_name="contacts",
    )
    full_name = models.CharField(max_length=255)
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True, validators=[validate_phone])
    role = models.CharField(max_length=100, blank=True)
    is_deleted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "contacts"
        # Email must be unique per company
        constraints = [
            models.UniqueConstraint(
                fields=["company", "email"],
                condition=models.Q(is_deleted=False),
                name="unique_email_per_company",
            )
        ]

    def __str__(self):
        return f"{self.full_name} <{self.email}>"
