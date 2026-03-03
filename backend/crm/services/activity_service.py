from crm.models.activity_log import ActivityLog


def log_activity(user, action: str, model_name: str, object_id):
    """
    Create an audit log entry.
    action: 'CREATE' | 'UPDATE' | 'DELETE'
    """
    ActivityLog.objects.create(
        organization=user.organization,
        user=user,
        action=action,
        model_name=model_name,
        object_id=str(object_id),
    )
