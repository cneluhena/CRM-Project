from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin
from django.contrib.auth.forms import UserCreationForm, UserChangeForm

from crm.models import Organization, User, Company, Contact, ActivityLog

# Customize the admin for our custom User model so that passwords are
# handled properly (hashed) and the usual add/change forms are used.

class CRMUserCreationForm(UserCreationForm):
    class Meta:
        model = User
        fields = ("email", "full_name", "organization", "role")


class CRMUserChangeForm(UserChangeForm):
    class Meta:
        model = User
        fields = ("email", "full_name", "organization", "role", "is_active", "is_staff")


@admin.register(User)
class CRMUserAdmin(DjangoUserAdmin):
    add_form = CRMUserCreationForm
    form = CRMUserChangeForm
    model = User
    list_display = ("email", "full_name", "role", "is_staff", "is_active")
    list_filter = ("role", "is_staff", "is_active")

    fieldsets = (
        (None, {"fields": ("email", "password")} ),
        ("Personal info", {"fields": ("full_name", "organization")} ),
        ("Permissions", {"fields": ("role", "is_staff", "is_active")} ),
    )
    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "full_name", "organization", "role", "password1", "password2", "is_staff", "is_active"),
        }),
    )
    search_fields = ("email",)
    ordering = ("email",)


admin.site.register(Organization)
admin.site.register(Company)
admin.site.register(Contact)
admin.site.register(ActivityLog)
