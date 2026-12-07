export interface AppConfig {
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  webOrigins: string[];
  throttleLimit: number;
  trustProxy: boolean | number | string;
  firebase: {
    projectId: string;
    clientEmail?: string;
    privateKey?: string;
    usingEmulator: boolean;
  };
}

const NODE_ENVS = ['development', 'production', 'test'] as const;

/** Environment values are strings when set; anything else is treated as missing. */
function readString(raw: unknown): string | undefined {
  return typeof raw === 'string' && raw.trim() !== '' ? raw.trim() : undefined;
}

function readInt(raw: unknown, name: string, fallback: number): number {
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) throw new Error(`${name} must be a positive integer`);
  return value;
}

function readFirebaseConfigProjectId(raw: unknown): string | undefined {
  const json = readString(raw);
  if (!json?.startsWith('{')) return undefined;
  try {
    const parsed = JSON.parse(json) as { projectId?: unknown };
    return readString(parsed.projectId);
  } catch {
    return undefined;
  }
}

/**
 * Validates the environment once at boot so misconfiguration fails fast with a clear
 * message instead of surfacing later as an obscure Firebase error.
 */
export function loadConfig(env: Record<string, unknown> = process.env): AppConfig {
  const nodeEnv = (readString(env.NODE_ENV) ?? 'development') as AppConfig['nodeEnv'];
  if (!NODE_ENVS.includes(nodeEnv)) throw new Error(`NODE_ENV must be one of ${NODE_ENVS.join(', ')}`);

  const projectId =
    readString(env.FIREBASE_PROJECT_ID) ??
    readString(env.GCLOUD_PROJECT) ??
    readString(env.GOOGLE_CLOUD_PROJECT) ??
    readFirebaseConfigProjectId(env.FIREBASE_CONFIG);
  if (!projectId) throw new Error('FIREBASE_PROJECT_ID is required');

  const usingEmulator = Boolean(
    readString(env.FIRESTORE_EMULATOR_HOST) ?? readString(env.FIREBASE_AUTH_EMULATOR_HOST),
  );
  if (nodeEnv === 'production' && usingEmulator) {
    throw new Error('Emulator hosts must not be set when NODE_ENV=production');
  }

  const clientEmail = readString(env.FIREBASE_CLIENT_EMAIL);
  // Hosting dashboards usually store the key on one line with literal "\n" sequences.
  const privateKey = readString(env.FIREBASE_PRIVATE_KEY)?.replace(/\\n/g, '\n');
  if (Boolean(clientEmail) !== Boolean(privateKey)) {
    throw new Error('FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY must be provided together');
  }

  const webOrigins = (readString(env.WEB_ORIGIN) ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const rawTrustProxy = readString(env.TRUST_PROXY);
  let trustProxy: boolean | number | string;
  if (rawTrustProxy !== undefined) {
    if (rawTrustProxy === 'false' || rawTrustProxy === '0') trustProxy = false;
    else if (rawTrustProxy === 'true') trustProxy = true;
    else if (/^\d+$/.test(rawTrustProxy)) trustProxy = Number(rawTrustProxy);
    else trustProxy = rawTrustProxy;
  } else {
    // Only trust a single ingress hop automatically when managed GCP runtime markers are present.
    trustProxy = (readString(env.K_SERVICE) ?? readString(env.FUNCTION_TARGET)) ? 1 : false;
  }

  return {
    port: readInt(env.PORT, 'PORT', 3001),
    nodeEnv,
    webOrigins,
    throttleLimit: readInt(env.THROTTLE_LIMIT, 'THROTTLE_LIMIT', 120),
    trustProxy,
    firebase: { projectId, clientEmail, privateKey, usingEmulator },
  };
}

export const APP_CONFIG = Symbol('APP_CONFIG');
