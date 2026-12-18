import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  initializeAppCheck,
  ReCaptchaV3Provider,
} from 'firebase/app-check';
import {
  browserLocalPersistence,
  connectAuthEmulator,
  getAuth,
  setPersistence,
  type Auth,
} from 'firebase/auth';
import {
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseAppletConfig from '@/firebase-applet-config.json';

interface AppletFirebaseConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  recaptchaSiteKey?: string;
}

const config = firebaseAppletConfig as AppletFirebaseConfig;

export const FIREBASE_DATABASE_ID = config.firestoreDatabaseId;
export const FIREBASE_PROJECT_ID = config.projectId;
export const FIREBASE_APP_CHECK_KEY =
  import.meta.env.VITE_FIREBASE_APP_CHECK_SITE_KEY || config.recaptchaSiteKey || '';

export const isFirebaseConfigured = Boolean(
  config.apiKey && config.authDomain && config.projectId && config.appId && config.firestoreDatabaseId
);

export const firebaseApp: FirebaseApp = getApps().length
  ? getApp()
  : initializeApp({
      apiKey: config.apiKey,
      authDomain: config.authDomain,
      projectId: config.projectId,
      storageBucket: config.storageBucket,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId,
    });

export const auth: Auth = getAuth(firebaseApp);
export const db: Firestore = getFirestore(firebaseApp, config.firestoreDatabaseId);

let emulatorsConnected = false;
let appCheckInitialized = false;
let connectionTested = false;

export const isUsingEmulators =
  import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true';

if (typeof window !== 'undefined') {
  void setPersistence(auth, browserLocalPersistence).catch(() => {
    // Fallback gracefully in restricted iframe storage contexts
  });

  if (isUsingEmulators && !emulatorsConnected) {
    emulatorsConnected = true;
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }

  if (!isUsingEmulators && FIREBASE_APP_CHECK_KEY && !appCheckInitialized) {
    appCheckInitialized = true;
    try {
      initializeAppCheck(firebaseApp, {
        provider: new ReCaptchaV3Provider(FIREBASE_APP_CHECK_KEY),
        isTokenAutoRefreshEnabled: true,
      });
    } catch {
      // App Check unavailable until domain/key is registered in Firebase Console
    }
  }
}

export async function testFirestoreConnection(): Promise<{
  reachable: boolean;
  errorMessage?: string;
}> {
  if (connectionTested) {
    return { reachable: true };
  }
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return { reachable: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('the client is offline')) {
      console.error('Veuillez vérifier la configuration Firebase : client hors ligne.');
      return { reachable: false, errorMessage: message };
    }
    // Permission denied confirms the server responded and rules are active
    return { reachable: true };
  }
}

if (typeof window !== 'undefined' && isFirebaseConfigured) {
  void testFirestoreConnection();
}
