# Multi-Tenant CRM — Full Stack

> Django REST Framework · React · PostgreSQL · AWS S3

---

## Architecture Overview

```
crm-project/
├── backend/                  # Django 4.2 + DRF
│   ├── config/
│   │   ├── settings.py       # All config via env vars
│   │   └── urls.py           # Versioned routing /api/v1/
│   ├── crm/
│   │   ├── models/           # Organization, User, Company, Contact, ActivityLog
│   │   ├── serializers/      # DRF serializers with validation
│   │   ├── views/            # ViewSets + TenantViewSetMixin
│   │   ├── permissions/      # CRMObjectPermission, IsAdminRole, IsManagerOrAdmin
│   │   └── services/         # activity_service.py, s3_service.py
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/                 # React 18 + Vite
    └── src/
        ├── api/              # client.js (Axios + auto-refresh), services.js
        ├── store/            # AuthContext (React Context)
        ├── hooks/            # useApi — loading/error state management
        ├── components/       # ProtectedRoute, Pagination
        └── pages/            # Login, Dashboard, Companies, CompanyDetail, ActivityLog
```

---

## Multi-Tenant Strategy

Every model that holds org-specific data has an `organization` FK. The
`TenantViewSetMixin` on all ViewSets automatically applies
`.filter(organization=request.user.organization)` to every queryset — users
**cannot** ever read or modify another tenant's records.

---

## Role-Based Access Control

| Action | Admin | Manager | Staff |
|--------|-------|---------|-------|
| Read   | ✅    | ✅      | ✅    |
| Create | ✅    | ✅      | ✅    |
| Update | ✅    | ✅      | ❌    |
| Delete | ✅    | ❌      | ❌    |

Enforced via the `CRMObjectPermission` class on every ViewSet.

---

## AWS S3 — Bucket Access Strategy

- Bucket is **private** — no public access
- Logos are stored under `logos/<company_id>/<uuid>-<filename>`
- Access is via **pre-signed URLs** (1 hour expiry) generated in
  `s3_service.generate_presigned_url()`
- IAM user has minimal permissions: `s3:PutObject` + `s3:GetObject` scoped to
  the single bucket only (principle of least privilege)
- **No credentials in code** — all loaded from environment variables

---

## Quick Start

### Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

cp .env.example .env   # fill in your values

python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend

```bash
cd frontend
cp .env.example .env   # set VITE_API_URL=http://localhost:8000
npm install
npm run dev
```

---

## API Endpoints

All endpoints under `/api/v1/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register/` | Create account + org |
| POST | `/auth/login/` | JWT token pair |
| POST | `/auth/refresh/` | Refresh access token |
| GET | `/auth/me/` | Current user |
| GET/POST | `/companies/` | List / create |
| GET/PATCH/DELETE | `/companies/{id}/` | Retrieve / update / soft-delete |
| POST | `/companies/{id}/upload-logo/` | S3 logo upload |
| GET/POST | `/contacts/` | List / create (filter by `?company_id=`) |
| GET/PATCH/DELETE | `/contacts/{id}/` | Retrieve / update / soft-delete |
| GET | `/activity-logs/` | Read-only audit trail |

All list endpoints support `?search=`, `?page=`, `?ordering=`, and model-specific filter params.

---

## Activity Log

Every `CREATE`, `UPDATE`, and `DELETE` on Company or Contact automatically
writes an `ActivityLog` entry via `log_activity()` called from the
`TenantViewSetMixin.perform_*` hooks. No signal magic — explicit and traceable.

---

## Soft Delete

Companies and Contacts use `is_deleted=True` instead of physical deletion.
The `TenantViewSetMixin` base queryset always appends `.filter(is_deleted=False)`.

---

## Production Checklist

- [x] `.env` / `.env.example` with all secrets
- [x] `DEBUG=False` + proper `ALLOWED_HOSTS` in prod
- [x] PostgreSQL-ready (no SQLite)
- [x] CORS configured via env var
- [x] JWT with short-lived access tokens + refresh
- [x] Custom exception handler — consistent error envelope
- [x] Versioned API (`/api/v1/`)
- [x] Pagination on all list endpoints
- [x] IAM least-privilege S3 config
