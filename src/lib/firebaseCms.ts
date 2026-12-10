import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { getFirebaseServices, isFirebaseConfigured } from './firebase';
import { FIRESTORE_COLLECTIONS } from './firebaseRepository';
import { apiRequest } from './api';
import type { Department, HomepageContent, InstitutionSettings } from '../types';

export { isFirebaseConfigured };

export interface FirestoreSiteOverlay {
  institution?: Partial<InstitutionSettings>;
  homepage_content?: Partial<HomepageContent>;
  departments?: Department[];
}

/**
 * Reads permanent CMS settings and departments from Cloud Firestore when configured.
 * Gracefully returns null if Firebase env vars are not set or Firestore is unreachable.
 */
export async function loadFirestoreSiteOverlay(): Promise<FirestoreSiteOverlay | null> {
  if (!isFirebaseConfigured()) return null;
  const svc = getFirebaseServices();
  if (!svc) return null;

  try {
    const [instSnap, hpSnap, deptSnap] = await Promise.all([
      getDoc(doc(svc.db, FIRESTORE_COLLECTIONS.siteSettings, 'institution')),
      getDoc(doc(svc.db, FIRESTORE_COLLECTIONS.siteSettings, 'homepage_content')),
      getDocs(query(collection(svc.db, FIRESTORE_COLLECTIONS.departments), orderBy('display_order', 'asc'))),
    ]);

    const overlay: FirestoreSiteOverlay = {};

    if (instSnap.exists()) {
      const data = instSnap.data();
      delete data.updatedAt;
      overlay.institution = data as Partial<InstitutionSettings>;
    }

    if (hpSnap.exists()) {
      const data = hpSnap.data();
      delete data.updatedAt;
      overlay.homepage_content = data as Partial<HomepageContent>;
    }

    if (!deptSnap.empty) {
      overlay.departments = deptSnap.docs.map((d, idx) => {
        const raw = d.data();
        return {
          id: typeof raw.id === 'number' ? raw.id : idx + 1,
          name: String(raw.name || ''),
          slug: String(raw.slug || d.id),
          faculty: String(raw.faculty || ''),
          description: String(raw.description || ''),
          contact_email: String(raw.contact_email || ''),
          contact_phone: String(raw.contact_phone || ''),
          head_name: raw.head_name ? String(raw.head_name) : null,
          display_order: typeof raw.display_order === 'number' ? raw.display_order : idx + 1,
        };
      });
    }

    return overlay;
  } catch {
    return null;
  }
}

/**
 * Persists Homepage CMS content (Hero, Graduation Gallery, About, Stats, Pathways, etc.)
 * to Cloud Firestore so edits survive Vercel serverless restarts.
 */
export async function saveFirestoreHomepageContent(content: HomepageContent): Promise<boolean> {
  if (!isFirebaseConfigured()) return false;
  const svc = getFirebaseServices();
  if (!svc) return false;
  try {
    await setDoc(
      doc(svc.db, FIRESTORE_COLLECTIONS.siteSettings, 'homepage_content'),
      { ...content, updatedAt: serverTimestamp() },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Persists Institutional Site Settings (name, motto, phones, emails, Facebook/Instagram URLs)
 * to Cloud Firestore.
 */
export async function saveFirestoreInstitutionSettings(
  institution: Record<string, unknown>
): Promise<boolean> {
  if (!isFirebaseConfigured()) return false;
  const svc = getFirebaseServices();
  if (!svc) return false;
  try {
    await setDoc(
      doc(svc.db, FIRESTORE_COLLECTIONS.siteSettings, 'institution'),
      { ...institution, updatedAt: serverTimestamp() },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Syncs a Department & HOD record to Cloud Firestore.
 */
export async function saveFirestoreDepartment(dept: Department): Promise<boolean> {
  if (!isFirebaseConfigured()) return false;
  const svc = getFirebaseServices();
  if (!svc) return false;
  try {
    const docId = dept.slug || `dept-${dept.id}`;
    await setDoc(
      doc(svc.db, FIRESTORE_COLLECTIONS.departments, docId),
      { ...dept, updatedAt: serverTimestamp() },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

/**
 * Deletes a Department record from Cloud Firestore.
 */
export async function deleteFirestoreDepartment(slugOrId: string): Promise<boolean> {
  if (!isFirebaseConfigured()) return false;
  const svc = getFirebaseServices();
  if (!svc) return false;
  try {
    await deleteDoc(doc(svc.db, FIRESTORE_COLLECTIONS.departments, slugOrId));
    return true;
  } catch {
    return false;
  }
}

/**
 * Uploads an image or PDF to Firebase Storage (permanent public HTTPS URL on Vercel)
 * when Firebase is configured, with automatic fallback to the local Express upload endpoint.
 */
export async function uploadCmsMediaFile(file: File, altText: string): Promise<string> {
  const isPdf = file.type === 'application/pdf';
  const isAllowedImage = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type);
  if (!isPdf && !isAllowedImage) {
    throw new Error('Only PNG, JPEG, WebP images and PDF documents are supported.');
  }
  if (isAllowedImage && file.size > 5 * 1024 * 1024) {
    throw new Error('Images must be 5 MB or smaller.');
  }
  if (isPdf && file.size > 10 * 1024 * 1024) {
    throw new Error('PDF files must be 10 MB or smaller.');
  }

  // Prefer permanent Firebase Storage when configured
  if (isFirebaseConfigured()) {
    const svc = getFirebaseServices();
    if (svc) {
      try {
        const ext = isPdf
          ? '.pdf'
          : file.type === 'image/png'
            ? '.png'
            : file.type === 'image/webp'
              ? '.webp'
              : '.jpg';
        const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
        const folder = isPdf ? 'public/documents' : 'public/images';
        const storageRef = ref(svc.storage, `${folder}/${safeName}`);
        await uploadBytes(storageRef, file, {
          contentType: file.type,
          cacheControl: 'public, max-age=604800',
        });
        return await getDownloadURL(storageRef);
      } catch {
        // Fall through to Express API upload if Firebase Storage rules require Firebase Auth
      }
    }
  }

  // Fallback to backend Express upload endpoint
  const fd = new FormData();
  fd.append('file', file);
  fd.append('alt_text', altText);
  const res = await apiRequest<{ asset: { url: string } }>('/api/v1/admin/media/upload', {
    method: 'POST',
    body: fd,
  });
  return res.asset.url;
}
