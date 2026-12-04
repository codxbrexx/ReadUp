import { loadConfig } from './env';

const BASE = { FIREBASE_PROJECT_ID: 'demo-readup' };

describe('loadConfig', () => {
  it('applies defaults', () => {
    expect(loadConfig(BASE)).toEqual({
      port: 3001,
      nodeEnv: 'development',
      webOrigins: ['http://localhost:3000'],
      throttleLimit: 120,
      trustProxy: false,
      firebase: {
        projectId: 'demo-readup',
        clientEmail: undefined,
        privateKey: undefined,
        usingEmulator: false,
      },
    });
  });

  it('parses origins, ports and emulator hosts', () => {
    const config = loadConfig({
      ...BASE,
      PORT: '8080',
      WEB_ORIGIN: 'https://readup.app, https://www.readup.app',
      FIRESTORE_EMULATOR_HOST: '127.0.0.1:8080',
    });
    expect(config.port).toBe(8080);
    expect(config.webOrigins).toEqual(['https://readup.app', 'https://www.readup.app']);
    expect(config.firebase.usingEmulator).toBe(true);
  });

  it('restores newlines in a single-line private key', () => {
    const config = loadConfig({
      ...BASE,
      FIREBASE_CLIENT_EMAIL: 'svc@x.iam',
      FIREBASE_PRIVATE_KEY: 'line1\\nline2',
    });
    expect(config.firebase.privateKey).toBe('line1\nline2');
  });

  it('falls back to Firebase runtime project environment variables', () => {
    expect(loadConfig({ GCLOUD_PROJECT: 'readup-b3408' }).firebase.projectId).toBe('readup-b3408');
    expect(
      loadConfig({ FIREBASE_CONFIG: JSON.stringify({ projectId: 'readup-b3408' }) }).firebase.projectId,
    ).toBe('readup-b3408');
  });

  it.each([
    [{}, 'FIREBASE_PROJECT_ID is required'],
    [{ FIREBASE_CONFIG: 'not-json' }, 'FIREBASE_PROJECT_ID is required'],
    [{ ...BASE, NODE_ENV: 'staging' }, 'NODE_ENV must be one of'],
    [{ ...BASE, PORT: 'abc' }, 'PORT must be a positive integer'],
    [{ ...BASE, NODE_ENV: 'production', FIRESTORE_EMULATOR_HOST: 'x:1' }, 'Emulator hosts must not be set'],
    [{ ...BASE, FIREBASE_CLIENT_EMAIL: 'svc@x.iam' }, 'must be provided together'],
  ])('rejects invalid configuration %#', (env, message) => {
    expect(() => loadConfig(env)).toThrow(message);
  });
});
