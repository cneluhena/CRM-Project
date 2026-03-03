from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdminRole(BasePermission):
    """Only org admins."""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.role == "admin")


class IsManagerOrAdmin(BasePermission):
    """Managers and admins."""
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.role in ("admin", "manager")
        )


class CRMObjectPermission(BasePermission):
    """
    - Staff: read + create only (no update/delete)
    - Manager: read + create + update (no delete)
    - Admin: full access
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.method in SAFE_METHODS or request.method == "POST":
            return True  # All authenticated users
        if request.method in ("PUT", "PATCH"):
            return request.user.role in ("admin", "manager")
        if request.method == "DELETE":
            return request.user.role == "admin"
        return False
