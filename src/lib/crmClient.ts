import { apiRequest } from './api';
import type { CrmSubmission } from '../types';

const LOCAL_CRM_CACHE_KEY = 'saut_arusha_crm_sync_v1';

function hasFirebaseEnv(): boolean {
  return Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID &&
      import.meta.env.VITE_FIREBASE_APP_ID
  );
}

export interface PublicInquiryInput {
  full_name: string;
  email: string;
  phone?: string;
  department: string;
  programme_interest?: string;
  subject: string;
  source: 'admissions_guidance' | 'contact_page' | 'programme_inquiry' | 'eligibility_checker';
  message: string;
  website?: string;
}

function readLocalCrmCache(): CrmSubmission[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_CRM_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalCrmCache(items: CrmSubmission[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_CRM_CACHE_KEY, JSON.stringify(items.slice(0, 150)));
  } catch {
    // ignore storage quota issues
  }
}

export function updateLocalCrmEntry(id: number, patch: Partial<CrmSubmission>) {
  const existing = readLocalCrmCache();
  const idx = existing.findIndex((item) => item.id === id);
  if (idx === -1) return;
  existing[idx] = { ...existing[idx], ...patch, updated_at: new Date().toISOString() };
  writeLocalCrmCache(existing);
}

export function removeLocalCrmEntry(id: number) {
  const existing = readLocalCrmCache().filter((item) => item.id !== id);
  writeLocalCrmCache(existing);
}

/**
 * Submits a visitor Admissions Guidance or Contact Us inquiry directly into the
 * SAUT Arusha CRM pipeline (API database + Cloud Firestore when configured + local sync buffer).
 */
export async function submitPublicInquiry(input: PublicInquiryInput): Promise<{ message: string }> {
  const cleanPayload = {
    full_name: input.full_name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: (input.phone || '').trim(),
    department: input.department.trim() || 'Admissions Office',
    programme_interest: (input.programme_interest || '').trim(),
    subject: input.subject.trim(),
    source: input.source,
    message: input.message.trim(),
    website: input.website || '',
  };

  let apiMessage =
    'Thank you for contacting SAUT Arusha Centre. Our Admissions & CRM team has received your inquiry and will respond promptly.';
  let createdId = Date.now();

  try {
    const res = await apiRequest<{ message: string; submissionId?: number }>('/api/v1/contact', {
      method: 'POST',
      body: JSON.stringify(cleanPayload),
    });
    apiMessage = res.message || apiMessage;
    if (res.submissionId) createdId = res.submissionId;
  } catch (err) {
    if (!hasFirebaseEnv()) {
      throw err;
    }
  }

  // Lazy-load Cloud Firestore SDK only when Firebase env is configured (keeps mobile bundle tiny)
  if (hasFirebaseEnv() && !cleanPayload.website) {
    Promise.all([import('./firebase'), import('./firebaseRepository'), import('firebase/firestore')])
      .then(([{ getFirebaseServices }, { FIRESTORE_COLLECTIONS }, { addDoc, collection, serverTimestamp }]) => {
        const svc = getFirebaseServices();
        if (!svc) return;
        return addDoc(collection(svc.db, FIRESTORE_COLLECTIONS.contactSubmissions), {
          ...cleanPayload,
          status: 'new',
          priority: 'normal',
          admin_notes: '',
          createdAt: serverTimestamp(),
        });
      })
      .catch(() => {});
  }

  if (!cleanPayload.website) {
    const cached = readLocalCrmCache();
    const record: CrmSubmission = {
      id: createdId,
      full_name: cleanPayload.full_name,
      email: cleanPayload.email,
      phone: cleanPayload.phone || null,
      subject: cleanPayload.subject,
      department: cleanPayload.department,
      programme_interest: cleanPayload.programme_interest || null,
      source: cleanPayload.source,
      message: cleanPayload.message,
      status: 'new',
      priority: 'normal',
      assigned_to: null,
      admin_notes: '',
      created_at: new Date().toISOString(),
    };
    writeLocalCrmCache([record, ...cached.filter((c) => c.email !== record.email || c.subject !== record.subject)]);
  }

  return { message: apiMessage };
}

/**
 * Merges server CRM inquiries with Cloud Firestore (when configured) and replays any
 * buffered browser inquiries if a serverless container cold-started.
 */
export async function loadMergedCrmSubmissions(serverList: CrmSubmission[]): Promise<CrmSubmission[]> {
  const map = new Map<string, CrmSubmission>();
  const keyOf = (s: { email: string; subject: string; message: string }) =>
    `${s.email.toLowerCase()}|${s.subject.trim()}|${s.message.trim().slice(0, 80)}`;

  for (const s of serverList) {
    map.set(keyOf(s), s);
  }

  const localItems = readLocalCrmCache();
  for (const item of localItems) {
    const k = keyOf(item);
    if (!map.has(k)) {
      try {
        const res = await apiRequest<{ submissionId?: number }>('/api/v1/contact', {
          method: 'POST',
          body: JSON.stringify({
            full_name: item.full_name,
            email: item.email,
            phone: item.phone || '',
            department: item.department,
            programme_interest: item.programme_interest || '',
            subject: item.subject,
            source:
              item.source === 'admissions_guidance' ||
              item.source === 'contact_page' ||
              item.source === 'programme_inquiry' ||
              item.source === 'eligibility_checker'
                ? item.source
                : 'contact_page',
            message: item.message,
          }),
        });
        const synced = { ...item, id: res.submissionId || item.id };
        map.set(k, synced);
      } catch {
        map.set(k, item);
      }
    }
  }

  if (hasFirebaseEnv()) {
    try {
      const [{ getFirebaseServices }, { FIRESTORE_COLLECTIONS }, { collection, getDocs, limit, orderBy, query }] =
        await Promise.all([import('./firebase'), import('./firebaseRepository'), import('firebase/firestore')]);
      const svc = getFirebaseServices();
      if (svc) {
        const snap = await getDocs(
          query(collection(svc.db, FIRESTORE_COLLECTIONS.contactSubmissions), orderBy('createdAt', 'desc'), limit(100))
        );
        snap.docs.forEach((docSnap, idx) => {
          const d = docSnap.data();
          const candidate: CrmSubmission = {
            id: 900000 + idx,
            full_name: String(d.full_name || ''),
            email: String(d.email || ''),
            phone: d.phone ? String(d.phone) : null,
            subject: String(d.subject || 'Inquiry'),
            department: String(d.department || 'Admissions Office'),
            programme_interest: d.programme_interest ? String(d.programme_interest) : null,
            source: String(d.source || 'contact_page'),
            message: String(d.message || ''),
            status: (d.status as CrmSubmission['status']) || 'new',
            priority: (d.priority as CrmSubmission['priority']) || 'normal',
            assigned_to: d.assigned_to ? String(d.assigned_to) : null,
            admin_notes: String(d.admin_notes || ''),
            created_at:
              d.createdAt && typeof d.createdAt.toDate === 'function'
                ? d.createdAt.toDate().toISOString()
                : new Date().toISOString(),
          };
          const k = keyOf(candidate);
          if (!map.has(k)) map.set(k, candidate);
        });
      }
    } catch {
      // ignore if Firestore rules restrict unauthenticated reads
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}
