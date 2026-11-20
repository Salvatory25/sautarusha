import * as crypto from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore, Timestamp } from 'firebase-admin/firestore';
import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { z } from 'zod';

initializeApp();
const db = getFirestore();
const auth = getAuth();

const VALID_ROLES = ['super_admin', 'publisher', 'content_editor', 'department_editor'] as const;
type StaffRole = (typeof VALID_ROLES)[number];

async function writeAuditLog(entry: {
  actorUid: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string;
  details?: Record<string, unknown>;
}) {
  await db.collection('audit_logs').add({
    ...entry,
    details: entry.details ?? {},
    createdAt: FieldValue.serverTimestamp(),
  });
}

/**
 * Firestore-backed sliding window rate limiter for sensitive public endpoints.
 * Prevents spam & Firestore write amplification attacks.
 */
async function enforceRateLimit(bucketKey: string, maxRequests: number, windowSeconds: number): Promise<boolean> {
  const ref = db.collection('_rate_limits').doc(bucketKey);
  const nowMs = Date.now();
  const windowMs = windowSeconds * 1000;

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.data() as { count?: number; windowStartMs?: number } | undefined;

    if (!data || !data.windowStartMs || nowMs - data.windowStartMs > windowMs) {
      tx.set(ref, { count: 1, windowStartMs: nowMs, expiresAt: Timestamp.fromMillis(nowMs + windowMs) });
      return true;
    }

    if ((data.count || 0) >= maxRequests) {
      return false;
    }

    tx.update(ref, { count: FieldValue.increment(1) });
    return true;
  });
}

// ============================================================================
// 1. One-Time Initial Super Administrator Bootstrap (Zero Hardcoded Credentials)
// ============================================================================
export const bootstrapSuperAdmin = onCall({ enforceAppCheck: false }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in with a verified Firebase Auth account first.');
  }

  const existingAdmins = await db
    .collection('users')
    .where('role', '==', 'super_admin')
    .limit(1)
    .get();

  if (!existingAdmins.empty) {
    throw new HttpsError('permission-denied', 'A Super Administrator already exists. Bootstrap is locked.');
  }

  const uid = request.auth.uid;
  const userRecord = await auth.getUser(uid);
  const email = (userRecord.email || '').toLowerCase();

  await auth.setCustomUserClaims(uid, {
    role: 'super_admin',
    departmentId: null,
  });

  await db.collection('users').doc(uid).set({
    uid,
    email,
    displayName: userRecord.displayName || 'SAUT Arusha Super Administrator',
    role: 'super_admin',
    departmentId: null,
    isActive: true,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  await writeAuditLog({
    actorUid: uid,
    actorEmail: email,
    action: 'auth.bootstrap_super_admin',
    entityType: 'users',
    entityId: uid,
  });

  return { status: 'ok', role: 'super_admin' };
});

// ============================================================================
// 2. Server-Side RBAC Staff Role Assignment (Super Admin Only)
// ============================================================================
const assignRoleSchema = z.object({
  targetUid: z.string().min(6).max(128).optional(),
  email: z.string().email().max(160),
  displayName: z.string().trim().min(2).max(120),
  password: z.string().min(12).max(128).optional(),
  role: z.enum(VALID_ROLES),
  departmentId: z.string().max(80).nullable().optional(),
  isActive: z.boolean().default(true),
});

export const setStaffRole = onCall({ enforceAppCheck: false }, async (request) => {
  if (!request.auth || request.auth.token.role !== 'super_admin') {
    throw new HttpsError('permission-denied', 'Only Super Administrators can manage CMS staff roles.');
  }

  const parsed = assignRoleSchema.safeParse(request.data);
  if (!parsed.success) {
    throw new HttpsError('invalid-argument', parsed.error.issues[0]?.message || 'Invalid staff user payload.');
  }

  const { email, displayName, password, role, departmentId, isActive } = parsed.data;
  if (role === 'department_editor' && !departmentId) {
    throw new HttpsError('invalid-argument', 'Department Editors must be assigned a departmentId.');
  }

  let targetUid = parsed.data.targetUid;
  if (!targetUid) {
    try {
      const existing = await auth.getUserByEmail(email.toLowerCase());
      targetUid = existing.uid;
    } catch {
      if (!password) {
        throw new HttpsError('invalid-argument', 'A strong initial password (>= 12 chars) is required for new users.');
      }
      const created = await auth.createUser({
        email: email.toLowerCase(),
        password,
        displayName,
        emailVerified: true,
        disabled: !isActive,
      });
      targetUid = created.uid;
    }
  } else {
    await auth.updateUser(targetUid, { displayName, disabled: !isActive });
  }

  const effectiveDept = role === 'department_editor' ? (departmentId ?? null) : null;
  await auth.setCustomUserClaims(targetUid, {
    role: role as StaffRole,
    departmentId: effectiveDept,
  });

  if (!isActive) {
    await auth.revokeRefreshTokens(targetUid);
  }

  await db.collection('users').doc(targetUid).set(
    {
      uid: targetUid,
      email: email.toLowerCase(),
      displayName,
      role,
      departmentId: effectiveDept,
      isActive,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  await writeAuditLog({
    actorUid: request.auth.uid,
    actorEmail: request.auth.token.email || null,
    action: 'rbac.set_staff_role',
    entityType: 'users',
    entityId: targetUid,
    details: { role, departmentId: effectiveDept, isActive },
  });

  return { uid: targetUid, role, departmentId: effectiveDept, isActive };
});

// ============================================================================
// 3. Rate-Limited Public Contact Form Endpoint
// ============================================================================
const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(''),
  department: z.string().trim().min(2).max(100).default('Admissions Office'),
  subject: z.string().trim().min(3).max(180),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(200).optional(),
});

export const submitContactInquiry = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const ipHash = crypto.createHash('sha256').update(req.ip || 'unknown').digest('hex').slice(0, 24);
  const allowed = await enforceRateLimit(`contact_${ipHash}`, 5, 900);
  if (!allowed) {
    res.status(429).json({ error: 'Too many inquiries submitted. Please try again in 15 minutes.' });
    return;
  }

  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid form submission.' });
    return;
  }

  // Silently accept honeypot traps without writing spam
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(201).json({ message: 'Thank you. Your inquiry has been received.' });
    return;
  }

  const docRef = await db.collection('contact_submissions').add({
    fullName: parsed.data.fullName,
    email: parsed.data.email.toLowerCase(),
    phone: parsed.data.phone || '',
    department: parsed.data.department,
    subject: parsed.data.subject,
    message: parsed.data.message,
    status: 'new',
    ipHash,
    createdAt: FieldValue.serverTimestamp(),
  });

  res.status(201).json({
    id: docRef.id,
    message: 'Thank you for contacting SAUT Arusha Centre. Our office will review your inquiry promptly.',
  });
});

// ============================================================================
// 4. Rate-Limited Consent-Verified Newsletter Endpoint
// ============================================================================
const newsletterSchema = z.object({
  email: z.string().trim().email().max(160),
  consentGiven: z.literal(true),
  website: z.string().max(200).optional(),
});

export const subscribeNewsletter = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  const ipHash = crypto.createHash('sha256').update(req.ip || 'unknown').digest('hex').slice(0, 24);
  const allowed = await enforceRateLimit(`newsletter_${ipHash}`, 6, 900);
  if (!allowed) {
    res.status(429).json({ error: 'Too many requests. Please try again later.' });
    return;
  }

  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Valid email and explicit consent are required.' });
    return;
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(201).json({ message: 'Subscribed successfully.' });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const docId = crypto.createHash('sha256').update(email).digest('hex').slice(0, 32);
  await db.collection('newsletter_subscribers').doc(docId).set(
    {
      email,
      consentGiven: true,
      status: 'active',
      subscribedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  res.status(201).json({ message: 'You are subscribed to official SAUT Arusha Centre updates.' });
});

// ============================================================================
// 5. Scheduled Publisher for News & Announcements (Every 15 Minutes)
// ============================================================================
export const publishScheduledNews = onSchedule('every 15 minutes', async () => {
  const now = Timestamp.now();
  const snap = await db
    .collection('news')
    .where('status', '==', 'scheduled')
    .where('scheduledFor', '<=', now)
    .limit(50)
    .get();

  if (snap.empty) return;
  const batch = db.batch();
  for (const doc of snap.docs) {
    batch.update(doc.ref, {
      status: 'published',
      publishedAt: doc.data().scheduledFor || FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  await batch.commit();
});

// ============================================================================
// 6. Automatic Immutable Audit Logging Triggers on Core CMS Collections
// ============================================================================
function createCollectionAuditTrigger(collectionName: string) {
  return onDocumentWritten(`${collectionName}/{docId}`, async (event) => {
    const before = event.data?.before.data();
    const after = event.data?.after.data();
    const action = !before ? 'create' : !after ? 'delete' : 'update';
    const actorUid = (after?.updatedBy || before?.updatedBy || null) as string | null;
    const actorEmail = (after?.updatedByEmail || before?.updatedByEmail || null) as string | null;

    await writeAuditLog({
      actorUid,
      actorEmail,
      action: `${collectionName}.${action}`,
      entityType: collectionName,
      entityId: event.params.docId,
      details: {
        title: after?.title || after?.fullName || before?.title || before?.fullName || event.params.docId,
        status: after?.status ?? null,
      },
    });
  });
}

export const auditNewsChanges = createCollectionAuditTrigger('news');
export const auditProgrammeChanges = createCollectionAuditTrigger('programmes');
export const auditAnnouncementChanges = createCollectionAuditTrigger('announcements');
export const auditSettingsChanges = createCollectionAuditTrigger('site_settings');
