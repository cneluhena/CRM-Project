from rest_framework import serializers
from crm.models import Organization, User, Company, Contact, ActivityLog


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = ["id", "name", "subscription_plan", "created_at"]


class UserSerializer(serializers.ModelSerializer):
    organization = OrganizationSerializer(read_only=True)

    class Meta:
        model = User
        fields = ["id", "email", "full_name", "role", "organization", "created_at"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    organization_name = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["email", "full_name", "password", "organization_name", "role"]

    def create(self, validated_data):
        org_name = validated_data.pop("organization_name")
        org, _ = Organization.objects.get_or_create(name=org_name)
        user = User.objects.create_user(organization=org, **validated_data)
        return user


class CompanySerializer(serializers.ModelSerializer):
    logo_url = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = [
            "id", "name", "industry", "country",
            "logo", "logo_url", "is_deleted", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "logo_url"]
        extra_kwargs = {"logo": {"write_only": True, "required": False}}

    def get_logo_url(self, obj):
        if obj.logo:
            from crm.services.s3_service import generate_presigned_url
            return generate_presigned_url(obj.logo)
        return None


class ContactSerializer(serializers.ModelSerializer):
    class Meta:
        model = Contact
        fields = [
            "id", "company", "full_name", "email", "phone",
            "role", "is_deleted", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate(self, attrs):
        company = attrs.get("company") or (self.instance.company if self.instance else None)
        email = attrs.get("email") or (self.instance.email if self.instance else None)
        qs = Contact.objects.filter(company=company, email=email, is_deleted=False)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError({"email": "Email already exists in this company."})
        return attrs


class ActivityLogSerializer(serializers.ModelSerializer):
    user_email = serializers.CharField(source="user.email", read_only=True)

    class Meta:
        model = ActivityLog
        fields = ["id", "user_email", "action", "model_name", "object_id", "timestamp"]
