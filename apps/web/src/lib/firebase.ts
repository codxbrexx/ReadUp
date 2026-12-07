import { type FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth';

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  ...(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
    ? { storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET }
    : {}),
  ...(process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
    ? { messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID }
    : {}),
  ...(process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
    ? { measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID }
    : {}),
};

const EMULATOR_HOST = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;

declare global {
  var __readupAuthEmulatorConnected: boolean | undefined;
}

function app(): FirebaseApp {
  return getApps().length > 0 ? getApp() : initializeApp(config);
}

/**
 * Firebase Auth is browser-only here: it is created lazily from effects and event handlers,
 * never during server rendering. The global flag keeps the emulator connection across hot reloads.
 */
export function getClientAuth(): Auth {
  if (typeof window === 'undefined') {
    throw new Error('Firebase Auth is only available in the browser.');
  }
  const auth = getAuth(app());
  if (EMULATOR_HOST && !globalThis.__readupAuthEmulatorConnected) {
    connectAuthEmulator(auth, `http://${EMULATOR_HOST}`, { disableWarnings: true });
    globalThis.__readupAuthEmulatorConnected = true;
  }
  return auth;
}

export function identityErrorMessage(error: unknown): string {
  const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined;
  const message = typeof error === 'object' && error !== null ? (error as { message?: unknown }).message : undefined;
  if (code === 'auth/network-request-failed') {
    return 'Cannot reach the sign-in service. Check your connection, or start the Firebase emulators with "pnpm emulators".';
  }
  if (
    code === 'auth/configuration-not-found' ||
    (typeof message === 'string' && message.includes('CONFIGURATION_NOT_FOUND'))
  ) {
    return 'Firebase Authentication is not set up for this project. Open Authentication in the Firebase Console, click Get started, and enable Anonymous sign-in.';
  }
  if (code === 'auth/admin-restricted-operation' || code === 'auth/operation-not-allowed') {
    return 'Anonymous sign-in is disabled for this Firebase project. Enable it under Authentication, Sign-in method.';
  }
  if (code === 'auth/invalid-api-key') {
    return 'Firebase Authentication configuration is invalid. Check your NEXT_PUBLIC_FIREBASE_* settings.';
  }
  return 'Could not create your learner profile. Please reload the page.';
}
