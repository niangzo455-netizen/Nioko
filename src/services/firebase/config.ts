import { isFirebaseConfigured, isUsingEmulators } from './firebaseConfig';

export interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseId: string;
}

export interface FirebaseReadinessStatus {
  configured: boolean;
  missingKeys: string[];
  mode: 'demo-preview' | 'connected';
  emulators: boolean;
}

/**
 * Indique l'état réel de la configuration client Firebase (firebase-applet-config.json).
 * Aucune clé privée ni secret administratif n'est présent dans le frontend.
 */
export function getFirebaseReadiness(): FirebaseReadinessStatus {
  return {
    configured: isFirebaseConfigured,
    missingKeys: isFirebaseConfigured ? [] : ['firebase-applet-config.json'],
    mode: isFirebaseConfigured ? 'connected' : 'demo-preview',
    emulators: isUsingEmulators,
  };
}
