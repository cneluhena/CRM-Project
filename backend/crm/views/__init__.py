from rest_framework import viewsets, status, generics
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db.models import Q
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser

from crm.models import Company, Contact, ActivityLog
from crm.serializers import (
    RegisterSerializer, UserSerializer,
    CompanySerializer, ContactSerializer, ActivityLogSerializer,
)
from crm.permissions import CRMObjectPermission, IsAdminRole
from crm.services.activity_service import log_activity
from crm.services.s3_service import upload_logo_to_s3
import uuid


# ── Auth ──────────────────────────────────────────────────────────────────────

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


# ── Tenant-scoped base ────────────────────────────────────────────────────────

class TenantViewSetMixin:
    """Automatically filters querysets to the authenticated user's organization."""

    def get_queryset(self):
        qs = super().get_queryset()
        return qs.filter(organization=self.request.user.organization, is_deleted=False)

    def perform_create(self, serializer):
        instance = serializer.save(organization=self.request.user.organization)
        log_activity(self.request.user, "CREATE", instance.__class__.__name__, instance.pk)

    def perform_update(self, serializer):
        instance = serializer.save()
        log_activity(self.request.user, "UPDATE", instance.__class__.__name__, instance.pk)

    def perform_destroy(self, instance):
        # Soft delete
        instance.is_deleted = True
        instance.save()
        log_activity(self.request.user, "DELETE", instance.__class__.__name__, instance.pk)


# ── Company ───────────────────────────────────────────────────────────────────

class CompanyViewSet(TenantViewSetMixin, viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [IsAuthenticated, CRMObjectPermission]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["industry", "country"]
    search_fields = ["name", "industry", "country"]
    ordering_fields = ["name", "created_at"]

    @action(detail=True, methods=["post"], url_path="upload-logo")
    def upload_logo(self, request, pk=None):
        company = self.get_object()
        logo_file = request.FILES.get("logo")
        if not logo_file:
            return Response({"detail": "No file provided."}, status=status.HTTP_400_BAD_REQUEST)
        key = upload_logo_to_s3(logo_file, f"{company.id}/{uuid.uuid4()}-{logo_file.name}")
        company.logo = key
        company.save()
        return Response({"logo_key": key})


# ── Contact ───────────────────────────────────────────────────────────────────

class ContactViewSet(TenantViewSetMixin, viewsets.ModelViewSet):
    queryset = Contact.objects.all()
    serializer_class = ContactSerializer
    permission_classes = [IsAuthenticated, CRMObjectPermission]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["company", "role"]
    search_fields = ["full_name", "email", "role"]
    ordering_fields = ["full_name", "created_at"]

    def get_queryset(self):
        qs = super().get_queryset()
        company_id = self.request.query_params.get("company_id")
        if company_id:
            qs = qs.filter(company_id=company_id)
        return qs


# ── Activity Log ──────────────────────────────────────────────────────────────

class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ["action", "model_name"]
    search_fields = ["model_name", "object_id"]
    ordering_fields = ["timestamp"]

    def get_queryset(self):
        return ActivityLog.objects.filter(organization=self.request.user.organization)
