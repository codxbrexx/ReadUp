import type { Firestore } from 'firebase-admin/firestore';
import { Timestamp } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { ComprehensionService } from './comprehension.service';

function makeFakeFirestore() {
  const store = new Map<string, Record<string, unknown>>();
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
        collection: (sub: string) => ({
          doc: (id: string) => docRef(`${root}/${uid}/${sub}/${id}`),
          orderBy: () => ({
            get() {
              const prefix = `${root}/${uid}/${sub}/`;
              const docs = Array.from(store.entries())
                .filter(([key]) => key.startsWith(prefix))
                .map(([key, val]) => ({
                  id: key.slice(prefix.length),
                  data: () => val,
                }));
              return Promise.resolve({ docs });
            },
          }),
        }),
      }),
    }),
    async runTransaction<T>(fn: (tx: unknown) => Promise<T>): Promise<T> {
      const tx = {
        get: (ref: ReturnType<typeof docRef>) => ref.get(),
        create: (ref: ReturnType<typeof docRef>, data: Record<string, unknown>) => {
          if (store.has(ref.path)) throw new Error('Already exists');
          store.set(ref.path, data);
        },
      };
      return fn(tx);
    },
  } as unknown as Firestore;

  return { db, store };
}

describe('ComprehensionService', () => {
  const user: AuthUser = { uid: 'learner-1', email: '', name: null };

  it('records attempts idempotently by attemptId without duplicating', async () => {
    const { db, store } = makeFakeFirestore();
    const service = new ComprehensionService(db);

    const payload = {
      attemptId: 'seq-recipe-1',
      activityType: 'SEQUENCE' as const,
      itemId: 'seq-tea-recipe',
      itemVersion: 'v1',
      band: 'A2',
      title: 'Morning Tea & Toast',
      supportMode: 'INDEPENDENT' as const,
      passed: true,
      scoreLabel: 'Order verified on first check',
      details: { order: ['boil', 'steep', 'pour'] },
    };

    const first = await service.recordAttempt(user, payload);
    const replay = await service.recordAttempt(user, payload);

    expect(first.id).toBe('seq-recipe-1');
    expect(replay.id).toBe('seq-recipe-1');
    expect(store.size).toBe(1);
  });

  it('summarizes independent passes, supported passes, and counts by activityType', async () => {
    const { db, store } = makeFakeFirestore();
    const service = new ComprehensionService(db);
    const now = Timestamp.now();

    store.set('users/learner-1/comprehensionAttempts/a1', {
      attemptId: 'a1',
      activityType: 'SEQUENCE',
      itemId: 'seq-1',
      itemVersion: 'v1',
      band: 'A2',
      title: 'Step order',
      supportMode: 'INDEPENDENT',
      passed: true,
      scoreLabel: 'Passed',
      details: {},
      createdAt: now,
    });
    store.set('users/learner-1/comprehensionAttempts/a2', {
      attemptId: 'a2',
      activityType: 'SUMMARY',
      itemId: 'sum-1',
      itemVersion: 'v1',
      band: 'B2',
      title: 'Bridge summary',
      supportMode: 'SUPPORTED',
      passed: true,
      scoreLabel: 'Revised with scaffold',
      details: {},
      createdAt: now,
    });
    store.set('users/learner-1/comprehensionAttempts/a3', {
      attemptId: 'a3',
      activityType: 'EXHIBIT',
      itemId: 'ex-1',
      itemVersion: 'v1',
      band: 'B1',
      title: 'Bus timetable',
      supportMode: 'INDEPENDENT',
      passed: false,
      scoreLabel: 'Misread weekday row',
      details: {},
      createdAt: now,
    });

    const summary = await service.getSummary(user);
    expect(summary.totalAttempts).toBe(3);
    expect(summary.independentPasses).toBe(1);
    expect(summary.supportedPasses).toBe(1);
    expect(summary.byType).toEqual({
      LITERAL: 0,
      INFERENCE: 0,
      SEQUENCE: 1,
      SUMMARY: 1,
      COMPARE: 0,
      EXHIBIT: 1,
    });
  });
});
