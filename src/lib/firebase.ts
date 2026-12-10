import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, type Auth } from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  connectFirestoreEmulator,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';
import { getStorage, connectStorageEmulator, type FirebaseStorage } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator, type Functions } from 'firebase/functions';
import { initializeAppCheck, ReCaptchaEnterpriseProvider, ReCaptchaV3Provider } from 'firebase/app-check';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyAbkYs-kd6SQdu-9oq2meYqHRjvjKNQKxc',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'sautarusha-47e26.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'sautarusha-47e26',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'sautarusha-47e26.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '254661660463',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:254661660463:web:ae4ef6eb998da7526a1bda',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let cachedStorage: FirebaseStorage | null = null;
let cachedFunctions: Functions | null = null;
let appCheckInitialized = false;
let emulatorsConnected = false;

export function getFirebaseServices(): {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  storage: FirebaseStorage;
  functions: Functions;
} | null {
  if (!isFirebaseConfigured()) return null;

  if (!cachedApp) {
    cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }

  // Initialize Firebase App Check in browser when site key is configured
  if (!appCheckInitialized && typeof window !== 'undefined') {
    const enterpriseKey = import.meta.env.VITE_RECAPTCHA_ENTERPRISE_SITE_KEY;
    const v3Key = import.meta.env.VITE_RECAPTCHA_V3_SITE_KEY;
    if (enterpriseKey) {
      initializeAppCheck(cachedApp, {
        provider: new ReCaptchaEnterpriseProvider(enterpriseKey),
        isTokenAutoRefreshEnabled: true,
      });
      appCheckInitialized = true;
    } else if (v3Key) {
      initializeAppCheck(cachedApp, {
        provider: new ReCaptchaV3Provider(v3Key),
        isTokenAutoRefreshEnabled: true,
      });
      appCheckInitialized = true;
    }
  }

  if (!cachedAuth) cachedAuth = getAuth(cachedApp);
  if (!cachedDb) {
    try {
      // Persistent IndexedDB local cache dramatically reduces redundant Firestore reads
      cachedDb = initializeFirestore(cachedApp, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      });
    } catch {
      cachedDb = getFirestore(cachedApp);
    }
  }
  if (!cachedStorage) cachedStorage = getStorage(cachedApp);
  if (!cachedFunctions) cachedFunctions = getFunctions(cachedApp);

  // Connect to local Firebase Emulator Suite during isolated development
  if (!emulatorsConnected && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
    connectAuthEmulator(cachedAuth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(cachedDb, '127.0.0.1', 8080);
    connectStorageEmulator(cachedStorage, '127.0.0.1', 9199);
    connectFunctionsEmulator(cachedFunctions, '127.0.0.1', 5001);
    emulatorsConnected = true;
  }

  return {
    app: cachedApp,
    auth: cachedAuth,
    db: cachedDb,
    storage: cachedStorage,
    functions: cachedFunctions,
  };
}
