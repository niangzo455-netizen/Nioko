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
}

function readEnvValue(key: keyof ImportMetaEnv): string {
  const value = import.meta.env[key];
  return typeof value === 'string' ? value.trim() : '';
}

export function getFirebaseClientConfig(): FirebaseClientConfig {
  return {
    apiKey: readEnvValue('VITE_FIREBASE_API_KEY'),
    authDomain: readEnvValue('VITE_FIREBASE_AUTH_DOMAIN'),
    projectId: readEnvValue('VITE_FIREBASE_PROJECT_ID'),
    storageBucket: readEnvValue('VITE_FIREBASE_STORAGE_BUCKET'),
    messagingSenderId: readEnvValue('VITE_FIREBASE_MESSAGING_SENDER_ID'),
    appId: readEnvValue('VITE_FIREBASE_APP_ID'),
    databaseId: readEnvValue('VITE_FIREBASE_DATABASE_ID'),
  };
}

/**
 * Vérifie si les variables client Firebase sont renseignées.
 * Aucune clé n'est codée en dur dans le frontend et aucun backend fictif n'est simulé.
 */
export function getFirebaseReadiness(): FirebaseReadinessStatus {
  const config = getFirebaseClientConfig();
  const requiredEntries: Array<[string, string]> = [
    ['VITE_FIREBASE_API_KEY', config.apiKey],
    ['VITE_FIREBASE_AUTH_DOMAIN', config.authDomain],
    ['VITE_FIREBASE_PROJECT_ID', config.projectId],
    ['VITE_FIREBASE_APP_ID', config.appId],
  ];

  const missingKeys = requiredEntries
    .filter(([, value]) => value.length === 0)
    .map(([key]) => key);

  return {
    configured: missingKeys.length === 0,
    missingKeys,
    mode: missingKeys.length === 0 ? 'connected' : 'demo-preview',
  };
}
