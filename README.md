# RentTrustAI

A full-stack trust-based rental ecosystem with role-based dashboards for Admin, Landlord, and Tenant.

## Tech Stack

- Frontend: Next.js + React + Tailwind CSS + Framer Motion + Recharts
- Backend: FastAPI + SQLAlchemy + JWT auth
- Database: PostgreSQL
- Storage Integration Ready: Cloudinary/S3 URL fields in issue/property workflows

## Core Product Modules

- Admin control layer:
  - users/properties/issues/disputes visibility
  - issue moderation (approve/reject fake reports)
  - fix proof verification and score updates
  - analytics cards and charts
- Landlord dashboard:
  - property management
  - requests visibility
  - issue handling and live repair proof upload
  - trust score speedometer
- Tenant dashboard:
  - property discovery and requests
  - rental passport + payment behavior scoring
  - live-capture-only issue raising
  - timeline tracking for issue lifecycle

## Trust Score Rules

- Tenant:
  - early payment: +5
  - late payment: -5
  - fake issue: -4
  - valid issue: +2
- Landlord:
  - fast verified fix: +5
  - rejected/slow fix: -3
  - deposit and maintenance hooks are modeled for extension

## Quick Start

### 1) Start PostgreSQL

```bash
docker compose up -d
```

### 2) Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Backend runs on `http://localhost:8000`.

### 3) Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env.local
npm run dev
```

Frontend runs on `http://localhost:3000`.

## Demo Accounts (seeded on backend startup)

- Admin: `admin@renttrust.ai` / `admin123`
- Landlord: `landlord@renttrust.ai` / `landlord123`
- Tenant: `tenant@renttrust.ai` / `tenant123`

## Production Notes

- Change `SECRET_KEY` in production.
- Use managed PostgreSQL, S3/Cloudinary signed upload URLs, and HTTPS.
- Add background jobs + WebSocket push for realtime notification delivery.
- Add Alembic migrations for schema versioning.

Frontend routes (pages) in your Next.js app are:

/
/login
/register
/dashboard
/dashboard/admin
/dashboard/landlord
/dashboard/tenant
