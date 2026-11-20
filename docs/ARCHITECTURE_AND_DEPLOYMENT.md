# SAUT Arusha Website — Firebase Architecture, Cost Governance, Deployment & Rollback Guide

## 1. Hosting Evaluation: Firebase Hosting vs. Firebase App Hosting

| Evaluation Criterion | Firebase Hosting (Classic + Functions v2) | Firebase App Hosting |
| :--- | :--- | :--- |
| **SEO & Crawling** | Excellent when paired with SSR Cloud Function rewrite + CDN `s-maxage` caching | Native Next.js / Angular SSR + ISR out of the box |
| **Dynamic CMS Updates** | Served live from Firestore with Cloud CDN edge caching (`Cache-Control: s-maxage=300`) | Automatic ISR revalidation |
| **Custom Domain & SSL** | Free managed TLS 1.3 for `sautarusha.ac.tz` & `staging.sautarusha.ac.tz` | Free managed TLS 1.3 |
| **Operating Cost Predictability** | Very low; static assets served directly from global CDN SSDs, Functions scale to zero | Low-to-moderate; Cloud Run scales to zero (`minInstances: 0` in `apphosting.yaml`) |
| **Required Billing Plan** | Spark (static only) or **Blaze** (with Cloud Functions v2) | **Blaze** required |

Both [firebase.json](firebase.json) and [apphosting.yaml](apphosting.yaml) are provided so SAUT Arusha IT can deploy via Firebase App Hosting or Firebase Hosting + Cloud Functions v2 cleanly.

---

## 2. Spark vs. Blaze Pricing Evaluation & Billing Alerts

- **Spark Plan (No-Cost Tier):** Suitable strictly for local Firebase Emulator Suite development. Does **not** support Cloud Functions v2 or Firebase App Hosting.
- **Blaze Plan (Pay-as-You-Go — Required for Production Functions & App Hosting):**
  - Retains full monthly/daily no-cost allowances (50,000 Firestore reads/day, 20,000 writes/day, 2M Cloud Functions invocations/month, 5 GB Cloud Storage).
  - **Mandatory Cost-Control Architecture Built Into This Codebase:**
    1. **Persistent Local Firestore Cache + Client TTL Cache (`src/lib/firebase.ts`, `src/lib/firebaseRepository.ts`):** Eliminates redundant Firestore reads across page navigations.
    2. **Strict Cursor Pagination (`limit` + `startAfter`):** Zero unbounded collection scans on `news`, `events`, `audit_logs`, or `contact_submissions`.
    3. **Firebase App Check (ReCAPTCHA Enterprise / v3):** Blocks automated scraping and bot traffic from inflating Firestore/Functions usage.
    4. **Rate-Limited Public Forms (`functions/src/index.ts`):** Caps contact & newsletter writes per IP window.
    5. **Cloud Run `minInstances: 0`, `maxInstances: 10` (`apphosting.yaml`):** Prevents runaway scaling costs.
  - **Mandatory Pre-Production Billing Guardrail:** Before upgrading any SAUT Arusha Firebase project to Blaze, configure Google Cloud Billing Budget Alerts at **\$5, \$15, \$30, and \$50/month** (50%, 80%, 100%) notifying SAUT IT & Finance administrators.

---

## 3. Environment Separation Strategy

| Environment | Firebase Project ID (Recommended) | Domain | Purpose |
| :--- | :--- | :--- | :--- |
| **Local Dev** | Firebase Emulator Suite (`demo-saut-arusha`) | `localhost:5173` / `:4000` | Offline zero-cost development & security rule unit testing |
| **Development** | `saut-arusha-dev` | `*.web.app` | Dedicated cloud dev integration |
| **Staging** | `saut-arusha-staging` | `staging.sautarusha.ac.tz` | Full institutional QA, content verification, and leadership sign-off |
| **Production** | `saut-arusha-prod` | `sautarusha.ac.tz` | Live public university platform (cut over ONLY after formal approval) |

---

## 4. Legacy Production Protection, Backup & Cutover Plan

> **CRITICAL:** Existing live `sautarusha.ac.tz` (`207.180.251.3`, Contabo/Plesk) currently exhibits an active WordPress gambling-cloaking compromise (`BARBARTOTO 4D`). Do NOT modify production until approved.

### Step 1: Forensic Backup (Mandatory Before Any Production Change)
1. Export full legacy MySQL database (`mysqldump --single-transaction ... | gzip`) and archive `/var/www/vhosts/sautarusha.ac.tz/httpdocs` offline with SHA-256 verification.
2. Rotate all Plesk, SSH, FTP, and database passwords on `207.180.251.3`.

### Step 2: Staging Verification (`staging.sautarusha.ac.tz`)
1. Deploy `firestore.rules`, `firestore.indexes.json`, `storage.rules`, `functions`, and the web app to `saut-arusha-staging`.
2. Enable **Firebase App Check** (ReCAPTCHA Enterprise) and **Email/Password Auth**; seed verified data with `scripts/seedFirestore.ts`; run `bootstrapSuperAdmin` once for the initial SAUT Super Administrator.
3. Verify every external university portal link (`oas.sautarusha.ac.tz`, `saris.sautarusha.ac.tz`, `library.sautarusha.ac.tz`, `webmail.sautarusha.ac.tz`) remains untouched and functional.
4. Complete the [Content Verification Checklist](CONTENT_VERIFICATION_CHECKLIST.md).

### Step 3: Authorized Production DNS Cutover
1. Verify **Google Workspace MX records (`aspmx.l.google.com`)** and **subdomains (`oas`, `saris`, `library`, `webmail`)** remain completely unchanged in Contabo DNS (`ns1–ns3.contabo.net`).
2. Update ONLY the root `A` / `TXT` records for `sautarusha.ac.tz` and `www.sautarusha.ac.tz` per Firebase custom domain verification.
3. Submit clean `/sitemap.xml` to Google Search Console and request removal of legacy hijacked casino URLs.

### Step 4: Ongoing Backups & Rollback
- Enable **Cloud Firestore Scheduled Exports** (daily export to a versioned, retention-locked Cloud Storage bucket in a dedicated backup region).
- **Application Rollback:** Firebase Hosting & App Hosting maintain immutable release history — roll back to the previous verified release in one click or CLI command (`npx -y firebase-tools@latest hosting:rollback`) in under 60 seconds.
- **Database Rollback:** Restore from daily Firestore export via `gcloud firestore import gs://<backup-bucket>/<timestamp>`.
