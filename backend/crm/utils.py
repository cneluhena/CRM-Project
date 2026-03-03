from rest_framework.views import exception_handler
from rest_framework.response import Response


def custom_exception_handler(exc, context):
    """Wrap all DRF errors in a consistent { success, error, detail } envelope."""
    response = exception_handler(exc, context)
    if response is not None:
        response.data = {
            "success": False,
            "error": response.status_code,
            "detail": response.data,
        }
    return response
