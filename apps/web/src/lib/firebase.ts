import { type FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { type Auth, connectAuthEmulator, getAuth } from 'firebase/auth';

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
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
  if (code === 'auth/network-request-failed') {
    return 'Cannot reach the sign-in service. Check your connection, or start the Firebase emulators with "pnpm emulators".';
  }
  if (code === 'auth/admin-restricted-operation' || code === 'auth/operation-not-allowed') {
    return 'Anonymous sign-in is disabled for this Firebase project. Enable it under Authentication, Sign-in method.';
  }
  return 'Could not create your learner profile. Please reload the page.';
}
