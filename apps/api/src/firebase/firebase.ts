import { type App, applicationDefault, cert, deleteApp, getApps, initializeApp } from 'firebase-admin/app';
import { type Auth, getAuth } from 'firebase-admin/auth';
import { type Firestore, getFirestore } from 'firebase-admin/firestore';
import type { AppConfig } from '../config/env';

export const FIRESTORE = Symbol('FIRESTORE');
export const FIREBASE_AUTH = Symbol('FIREBASE_AUTH');

export const Collections = {
  users: 'users',
  savedWords: 'savedWords',
  comprehensionAttempts: 'comprehensionAttempts',
  bookProgress: 'bookProgress',
  fluencyRuns: 'fluencyRuns',
  fluencyCounters: 'fluencyCounters',
  habits: 'habits',
  habitEvents: 'habitEvents',
  passages: 'passages',
  quizzes: 'quizzes',
  sessions: 'sessions',
  dictionary: 'dictionary',
} as const;

let firestore: Firestore | undefined;

export function getFirebaseApp(config: AppConfig['firebase']): App {
  const existing = getApps()[0];
  if (existing) return existing;

  const { projectId, clientEmail, privateKey, usingEmulator } = config;
  const credential =
    clientEmail && privateKey
      ? cert({ projectId, clientEmail, privateKey })
      : usingEmulator
        ? undefined
        : applicationDefault();

  return initializeApp({ projectId, ...(credential ? { credential } : {}) });
}

/** Firestore settings may only be applied once per process, so the instance is memoised. */
export function getDb(config: AppConfig['firebase']): Firestore {
  if (!firestore) {
    firestore = getFirestore(getFirebaseApp(config));
    firestore.settings({ ignoreUndefinedProperties: true });
  }
  return firestore;
}

export function getFirebaseAuth(config: AppConfig['firebase']): Auth {
  return getAuth(getFirebaseApp(config));
}

/** Releases gRPC connections so the process can exit after a graceful shutdown. */
export async function closeFirebase(): Promise<void> {
  firestore = undefined;
  await Promise.all(getApps().map((app) => deleteApp(app)));
}
