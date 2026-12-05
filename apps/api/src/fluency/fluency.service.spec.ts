import type { Firestore } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { FluencyService } from './fluency.service';

function makeFakeFirestore() {
  const store = new Map<string, Record<string, unknown>>();
  let lastLimit: number | null = null;

  const docRef = (path: string) => ({
    id: path.split('/').pop()!,
    path,
    get() {
      const data = store.get(path);
      return Promise.resolve({ exists: Boolean(data), id: path.split('/').pop()!, data: () => data });
    },
  });

  const db = {
    collection: (root: string) => ({
      doc: (uid: string) => ({
        collection: (sub: string) => {
          const queryDocs = (maxCount: number | null) => {
            const prefix = `${root}/${uid}/${sub}/`;
            let docs = Array.from(store.entries())
              .filter(([key]) => key.startsWith(prefix))
              .map(([key, val]) => ({ id: key.slice(prefix.length), data: () => val }));
            if (maxCount !== null) docs = docs.slice(0, maxCount);
            return Promise.resolve({ docs });
          };
          return {
            doc: (id: string) => docRef(`${root}/${uid}/${sub}/${id}`),
            orderBy: () => ({
              limit: (n: number) => {
                lastLimit = n;
                return { get: () => queryDocs(n) };
              },
              get: () => queryDocs(null),
            }),
          };
        },
      }),
    }),
    async runTransaction<T>(fn: (tx: unknown) => Promise<T>): Promise<T> {
      const tx = {
        get: (ref: ReturnType<typeof docRef>) => ref.get(),
        create: (ref: ReturnType<typeof docRef>, data: Record<string, unknown>) => {
          store.set(ref.path, data);
        },
        set: (ref: ReturnType<typeof docRef>, data: Record<string, unknown>) => {
          store.set(ref.path, data);
        },
      };
      return fn(tx);
    },
  } as unknown as Firestore;

  return { db, store, getLastLimit: () => lastLimit };
}

describe('FluencyService', () => {
  const user: AuthUser = { uid: 'reader-2', email: '', name: null };

  it('tracks lifetime counters in a dedicated counters doc and queries recent runs with limit(40)', async () => {
    const { db, store, getLastLimit } = makeFakeFirestore();
    const service = new FluencyService(db);

    const repeated = {
      runId: 'run-rep-1',
      packId: 'phrase-detour',
      title: 'The Detour Clauses',
      band: 'B1',
      kind: 'PHRASE_REREAD' as const,
      passNumber: 1,
      durationMs: 9200,
      replays: 2,
      comprehensionCorrect: true,
      isTransfer: false,
    };
    await service.recordRun(user, repeated);
    await service.recordRun(user, repeated); // retry should not double-increment counters

    await service.recordRun(user, {
      ...repeated,
      runId: 'run-trans-1',
      isTransfer: true,
    });
    await service.recordRun(user, {
      ...repeated,
      runId: 'run-oral-1',
      kind: 'ORAL_PRACTICE',
      isTransfer: false,
    });

    // Add 45 more distinct repeated runs to exceed limit(40)
    for (let i = 2; i <= 46; i++) {
      await service.recordRun(user, { ...repeated, runId: `run-rep-${i}` });
    }

    const summary = await service.getSummary(user);
    expect(getLastLimit()).toBe(40);
    expect(summary.recent).toHaveLength(40);
    expect(summary.totalRuns).toBe(48);
    expect(summary.repeatedRuns).toBe(46);
    expect(summary.transferRuns).toBe(1);
    expect(summary.oralRuns).toBe(1);
    expect(store.size).toBe(49); // 48 runs + 1 counters doc
  });
});
