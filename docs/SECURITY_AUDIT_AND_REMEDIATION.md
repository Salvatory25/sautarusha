# Security Audit of Legacy Site & New Platform Security Controls

## 1. Forensic Findings on Legacy Production (`sautarusha.ac.tz`)

Passive, non-destructive inspection performed on November 20, 2026 confirmed the following live issues (no production files were altered):

| Severity | Finding | Evidence |
| :--- | :--- | :--- |
| **CRITICAL** | Active PHP/WordPress cloaking & casino doorway hijack | `/about-us/`, `/baed/`, and `/mem/` return forged Indonesian online casino pages (`BARBARTOTO 4D`, `SLOT GACOR 2026`) to automated requests. `sitemap.xml` was modified on `2026-10-28`. |
| **CRITICAL** | Hidden gambling backlink injection on homepage | WordPress footer widget `#block-8` injects 26 hidden links (`left: -9999rem`) pointing to `barbartoto.*`, `toto slot`, `slot 4d`, and compromised third-party domains. |
| **HIGH** | Contact page returns HTTP 403 Forbidden | `https://sautarusha.ac.tz/contact/` is inaccessible. |
| **HIGH** | Admin username enumeration & open `wp-login.php` | `/wp-json/wp/v2/users` returns HTTP 200 publicly exposing the admin account slug; `/wp-login.php` returns HTTP 200. |
| **MEDIUM** | Missing HTTP security headers & version leaks | No `HSTS`, `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy`; leaks `PHP/8.2.36` and `PleskLin`. |
| **MEDIUM** | Leftover Kingster demo pages & fake US phone/address | Demo pages (`/give-to-kingster/`, `/personnel/bruce-willis-phd/`) remain indexed; live footer & department pages display `+1-2534-4456-3` and `Bothell, WA`. |

---

## 2. Security Controls Engineered Into the New Platform

1. **Zero WordPress Attack Surface:** Custom minimal Express + TypeScript backend eliminates vulnerable third-party CMS plugin ecosystems.
2. **Authentication & Session Security:**
   - Scrypt password hashing with unique 16-byte salt + timing-safe comparison (`crypto.timingSafeEqual`).
   - Enforced strong password policy (12+ characters, uppercase, lowercase, number, symbol).
   - No hardcoded credentials anywhere in source code.
   - Revocable server-side sessions delivered via `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies.
   - Built-in RFC 6238 **TOTP Multi-Factor Authentication (MFA)** for staff accounts.
   - Login and password-reset rate limiting (`10 attempts / 15 min`).
3. **Server-Enforced Role-Based Access Control (RBAC):**
   - `super_admin`, `publisher`, `content_editor`, `department_editor` enforced strictly in Express middleware (and replicated in PostgreSQL/Supabase RLS policies).
   - `department_editor` is restricted server-side to their assigned `department_id` and cannot publish directly or modify global settings.
4. **CSRF, XSS & SQL Injection Protection:**
   - Mandatory per-session `X-CSRF-Token` validation on all state-changing authenticated requests.
   - Server-side HTML allowlist sanitization strips `<script>`, `<iframe>`, `on*` handlers, and `javascript:` URLs.
   - 100% parameterized prepared SQL statements across all queries.
   - Strict Zod input validation on all public and administrative endpoints.
5. **Secure File Upload Validation:**
   - Binary magic-byte signature verification (PNG, JPEG, WebP, PDF only — rejects disguised PHP/HTML/scripts).
   - Strict size caps (5 MB images, 10 MB PDFs) and cryptographically randomized filenames.
6. **Hardened HTTP Security Headers & Audit Trail:**
   - `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Powered-By` stripped.
   - Comprehensive `audit_logs` table recording login attempts, content mutations, uploads, settings changes, and user management.
