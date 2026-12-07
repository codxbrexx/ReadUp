import type { Firestore } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { HabitsService } from './habits.service';

function makeFakeFirestore() {
  const store = new Map<string, Record<string, unknown>>();
  const docRef = (path: string) => ({
    id: path.split('/').pop()!,
    path,
    get() {
      const data = store.get(path);
      return Promise.resolve({ exists: Boolean(data), id: path.split('/').pop()!, data: () => data });
    },
    set(data: Record<string, unknown>) {
      store.set(path, data);
      return Promise.resolve();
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
                .map(([key, val]) => ({ id: key.slice(prefix.length), data: () => val }));
              return Promise.resolve({ docs });
            },
          }),
        }),
      }),
    }),
    async runTransaction<T>(fn: (tx: unknown) => Promise<T>): Promise<T> {
      const tx = {
        get: (ref: ReturnType<typeof docRef>) => ref.get(),
        set: (ref: ReturnType<typeof docRef>, data: Record<string, unknown>) => {
          store.set(ref.path, data);
        },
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

describe('HabitsService (Phase 8.2 Reading Goals & Gentle Return)', () => {
  const user: AuthUser = { uid: 'habit-reader-1', email: '', name: null };

  it('deduplicates eventId writes and filters counts strictly to eligibleStrands', async () => {
    const { db, store } = makeFakeFirestore();
    const service = new HabitsService(db);

    await service.updateConfig(user, {
      goalKind: 'ACTIVITIES',
      targetValue: 1,
      eligibleStrands: ['BOOKS'],
      paused: false,
      hideStreak: true,
      timezone: 'UTC',
    });

    const today = new Date().toISOString().slice(0, 10);

    // Chapter completion counts (eligible) + duplicate replay deduplicates
    await service.recordEvent(user, {
      eventId: 'ch-1-evt',
      strand: 'BOOKS',
      minutes: 6,
      localDate: today,
      label: 'Chapter 1',
    });
    await service.recordEvent(user, {
      eventId: 'ch-1-evt',
      strand: 'BOOKS',
      minutes: 6,
      localDate: today,
      label: 'Chapter 1',
    });
    // Spelling review recorded, but BOOKS-only goal ignores it for today's target count
    await service.recordEvent(user, {
      eventId: 'sp-1-evt',
      strand: 'SPELLING',
      minutes: 4,
      localDate: today,
      label: 'Spelling pattern',
    });

    const summary = await service.getSummary(user);
    expect(summary.config.version).toBe(1);
    expect(summary.config.hideStreak).toBe(true);
    expect(summary.todayEligibleActivities).toBe(1);
    expect(summary.todayEligibleMinutes).toBe(6);
    expect(store.size).toBe(3); // config + 2 distinct events
  });

  it('computes daysSinceLastActive for gentle return messaging after a break', async () => {
    const { db } = makeFakeFirestore();
    const service = new HabitsService(db);

    const fourDaysAgo = new Date(Date.now() - 4 * 86_400_000).toISOString().slice(0, 10);
    await service.recordEvent(user, {
      eventId: 'old-read',
      strand: 'READING',
      minutes: 10,
      localDate: fourDaysAgo,
      label: 'River passage',
    });

    const summary = await service.getSummary(user);
    expect(summary.daysSinceLastActive).toBeGreaterThanOrEqual(3);
  });
});
