# SAUT Arusha Centre — Official Website & Firebase CMS Platform

Modern, secure, accessible, SEO-optimized university digital platform built for **St. Augustine University of Tanzania (SAUT) — Arusha Centre** (`https://sautarusha.ac.tz/`).

## Architecture Overview (Firebase Backend + SEO-Ready React/TypeScript Frontend)

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, React Router v7, Lucide Icons, dynamic Open Graph / Twitter Card / JSON-LD structured data, code-split `/admin` CMS bundle.
- **Firebase Backend:**
  - **Firebase Authentication:** Email/Password + server-assigned Custom Claims RBAC (`super_admin`, `publisher`, `content_editor`, `department_editor`) + TOTP MFA support.
  - **Cloud Firestore:** 17 structured collections (`users`, `roles`, `news`, `announcements`, `programmes`, `faculties`, `departments`, `events`, `leadership`, `homepage_sections`, `media`, `institutional_links`, `contact_submissions`, `audit_logs`, `site_settings`, `research_publications`, `newsletter_subscribers`) with composite indexes ([firestore.indexes.json](firestore.indexes.json)) and red-team-hardened [firestore.rules](firestore.rules).
  - **Firebase Cloud Storage:** MIME-restricted, size-capped public media & PDF storage secured by [storage.rules](storage.rules).
  - **Firebase Cloud Functions v2 ([functions/src/index.ts](functions/src/index.ts)):** Server-side RBAC role management (`setStaffRole`), one-time bootstrap (`bootstrapSuperAdmin`), rate-limited public contact & newsletter endpoints, scheduled news publishing, and immutable audit triggers.
  - **Firebase App Check:** ReCAPTCHA Enterprise / v3 integration in [src/lib/firebase.ts](src/lib/firebase.ts).
  - **Local Isolated Fallback:** Built-in Express + native `node:sqlite` server allows full local preview, testing, and CMS operation before binding live Firebase credentials.

## Quick Start (Isolated Local Development)

> **Production Protection:** Completely isolated from live `sautarusha.ac.tz` (`207.180.251.3`). Never link an unrelated production Firebase project or alter DNS without explicit authorization, full backups, and staging sign-off.

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (never commit .env or service account keys)
cp .env.example .env

# 3. Run database migration & automated test suite
npm run db:migrate
npm run typecheck
npm test

# 4. Build production bundle & start local staging preview
npm run build
npm start
```

### Connecting Your Dedicated Firebase Development Project
```bash
# Authenticate CLI
npx -y firebase-tools@latest login

# Create a dedicated SAUT Arusha development project (do NOT reuse unrelated projects)
npx -y firebase-tools@latest projects:create saut-arusha-dev --display-name "SAUT Arusha Website (Dev)"
npx -y firebase-tools@latest use saut-arusha-dev

# Start local Firebase Emulator Suite (zero cloud cost during development)
npx -y firebase-tools@latest emulators:start

# Seed all verified SAUT Arusha Firestore collections into the emulator
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 npx tsx scripts/seedFirestore.ts

# Deploy Firestore rules, Storage rules, indexes, and Functions to staging/dev
npx -y firebase-tools@latest deploy --only firestore:rules,firestore:indexes,storage,functions
```

## Documentation Index
- [Firebase Architecture, Hosting Evaluation, Cost Management & Deployment Guide](docs/ARCHITECTURE_AND_DEPLOYMENT.md)
- [Security Audit of Legacy Production Site & Platform Controls](docs/SECURITY_AUDIT_AND_REMEDIATION.md)
- [Content Integrity & Institutional Verification Checklist](docs/CONTENT_VERIFICATION_CHECKLIST.md)
