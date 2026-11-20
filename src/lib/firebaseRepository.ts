/**
 * Cloud Firestore & Firebase Storage Repository for SAUT Arusha Centre.
 * Implements cursor pagination, in-memory TTL caching (cost control),
 * strict collection typing across all 17 collections, and Firebase Auth RBAC helpers.
 */
import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  type QueryDocumentSnapshot,
  type DocumentData,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { getFirebaseServices } from './firebase';

export const FIRESTORE_COLLECTIONS = {
  users: 'users',
  roles: 'roles',
  news: 'news',
  announcements: 'announcements',
  programmes: 'programmes',
  faculties: 'faculties',
  departments: 'departments',
  events: 'events',
  leadership: 'leadership',
  homepageSections: 'homepage_sections',
  media: 'media',
  institutionalLinks: 'institutional_links',
  contactSubmissions: 'contact_submissions',
  auditLogs: 'audit_logs',
  siteSettings: 'site_settings',
  researchPublications: 'research_publications',
  newsletterSubscribers: 'newsletter_subscribers',
} as const;

// Lightweight in-memory TTL cache to avoid duplicate Firestore reads on client route transitions
const memoryCache = new Map<string, { expiresAt: number; data: unknown }>();
const DEFAULT_TTL_MS = 3 * 60 * 1000; // 3 minutes

function readCache<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry || Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data as T;
}

function writeCache<T>(key: string, data: T, ttlMs = DEFAULT_TTL_MS) {
  memoryCache.set(key, { expiresAt: Date.now() + ttlMs, data });
}

export function invalidateFirestoreCache(prefix?: string) {
  if (!prefix) {
    memoryCache.clear();
    return;
  }
  for (const k of memoryCache.keys()) {
    if (k.startsWith(prefix)) memoryCache.delete(k);
  }
}

export async function fetchPublishedNewsPage(options: {
  category?: string;
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
}) {
  const svc = getFirebaseServices();
  if (!svc) return null;

  const pageSize = Math.min(options.pageSize || 12, 24);
  const constraints = [where('status', '==', 'published')];
  if (options.category && options.category !== 'All') {
    constraints.push(where('category', '==', options.category));
  }

  const q = options.cursor
    ? query(
        collection(svc.db, FIRESTORE_COLLECTIONS.news),
        ...constraints,
        orderBy('publishedAt', 'desc'),
        startAfter(options.cursor),
        limit(pageSize)
      )
    : query(
        collection(svc.db, FIRESTORE_COLLECTIONS.news),
        ...constraints,
        orderBy('publishedAt', 'desc'),
        limit(pageSize)
      );

  const snap = await getDocs(q);
  return {
    items: snap.docs.map((d) => ({ id: d.id, ...d.data() })),
    nextCursor: snap.docs.length === pageSize ? snap.docs[snap.docs.length - 1] : null,
  };
}

export async function fetchPublishedProgrammes(level?: string) {
  const svc = getFirebaseServices();
  if (!svc) return null;

  const cacheKey = `programmes:${level || 'all'}`;
  const cached = readCache<Array<Record<string, unknown>>>(cacheKey);
  if (cached) return cached;

  const constraints = [where('status', '==', 'published')];
  if (level && level !== 'all') {
    constraints.push(where('level', '==', level));
  }

  const q = query(
    collection(svc.db, FIRESTORE_COLLECTIONS.programmes),
    ...constraints,
    orderBy('displayOrder', 'asc'),
    limit(50)
  );
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  writeCache(cacheKey, items);
  return items;
}

export async function fetchPublicInstitutionSettings() {
  const svc = getFirebaseServices();
  if (!svc) return null;

  const cached = readCache<Record<string, unknown>>('settings:institution');
  if (cached) return cached;

  const snap = await getDoc(doc(svc.db, FIRESTORE_COLLECTIONS.siteSettings, 'institution'));
  const data = snap.exists() ? snap.data() : null;
  if (data) writeCache('settings:institution', data);
  return data;
}

export async function uploadMediaToFirebaseStorage(file: File, altText: string) {
  const svc = getFirebaseServices();
  if (!svc || !svc.auth.currentUser) {
    throw new Error('Firebase authentication required to upload media.');
  }

  const isPdf = file.type === 'application/pdf';
  const isAllowedImage = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type);
  if (!isPdf && !isAllowedImage) {
    throw new Error('Only PNG, JPEG, WebP images and PDF documents are permitted.');
  }
  if (isAllowedImage && file.size > 5 * 1024 * 1024) {
    throw new Error('Images must be 5 MB or smaller.');
  }
  if (isPdf && file.size > 10 * 1024 * 1024) {
    throw new Error('PDF documents must be 10 MB or smaller.');
  }

  const ext = isPdf ? '.pdf' : file.type === 'image/png' ? '.png' : file.type === 'image/webp' ? '.webp' : '.jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`;
  const folder = isPdf ? 'public/documents' : 'public/images';
  const storagePath = `${folder}/${safeName}`;
  const storageRef = ref(svc.storage, storagePath);

  await uploadBytes(storageRef, file, {
    contentType: file.type,
    cacheControl: 'public, max-age=604800, immutable',
  });
  const url = await getDownloadURL(storageRef);

  const mediaDoc = await addDoc(collection(svc.db, FIRESTORE_COLLECTIONS.media), {
    filename: safeName,
    originalName: file.name.slice(0, 180),
    mimeType: file.type,
    sizeBytes: file.size,
    storagePath,
    url,
    altText: altText.trim().slice(0, 240),
    isPublic: true,
    uploadedBy: svc.auth.currentUser.uid,
    createdAt: serverTimestamp(),
  });

  invalidateFirestoreCache('media:');
  return { id: mediaDoc.id, url, storagePath };
}

export async function deleteFirebaseMedia(mediaDocId: string, storagePath: string) {
  const svc = getFirebaseServices();
  if (!svc) return;
  if (storagePath) {
    await deleteObject(ref(svc.storage, storagePath)).catch(() => {});
  }
  await deleteDoc(doc(svc.db, FIRESTORE_COLLECTIONS.media, mediaDocId));
  invalidateFirestoreCache('media:');
}

export async function callSetStaffRole(payload: {
  email: string;
  displayName: string;
  password?: string;
  role: 'super_admin' | 'publisher' | 'content_editor' | 'department_editor';
  departmentId?: string | null;
  isActive?: boolean;
}) {
  const svc = getFirebaseServices();
  if (!svc) throw new Error('Firebase is not configured.');
  const fn = httpsCallable(svc.functions, 'setStaffRole');
  const res = await fn(payload);
  return res.data;
}

export async function updateFirestoreDoc(collectionName: string, id: string, data: Record<string, unknown>) {
  const svc = getFirebaseServices();
  if (!svc) throw new Error('Firebase is not configured.');
  await updateDoc(doc(svc.db, collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
  invalidateFirestoreCache(`${collectionName}:`);
}
