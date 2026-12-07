import type { Firestore } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { BooksService } from './books.service';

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
      };
      return fn(tx);
    },
  } as unknown as Firestore;

  return { db };
}

describe('BooksService', () => {
  const user: AuthUser = { uid: 'reader-1', email: '', name: null };

  it('keeps furthestConfirmedChapterIndex unaffected when peeking ahead or revisiting chapter 1', async () => {
    const { db } = makeFakeFirestore();
    const service = new BooksService(db);

    // Finish chapter 0 (chapter 1)
    const ch1 = await service.saveProgress(user, 'book-river-town', {
      version: 'v1',
      activeChapterIndex: 0,
      activeParagraphIndex: 2,
      confirmChapter: true,
    });
    expect(ch1.furthestConfirmedChapterIndex).toBe(0);

    // Peek ahead to chapter 2 (chapter 3) without confirming
    const peek = await service.saveProgress(user, 'book-river-town', {
      version: 'v1',
      activeChapterIndex: 2,
      activeParagraphIndex: 0,
      confirmChapter: false,
    });
    expect(peek.activeChapterIndex).toBe(2);
    expect(peek.furthestConfirmedChapterIndex).toBe(0);

    // Revisit chapter 0: active resets to 0, confirmed stays 0
    const revisit = await service.saveProgress(user, 'book-river-town', {
      version: 'v1',
      activeChapterIndex: 0,
      activeParagraphIndex: 0,
    });
    expect(revisit.activeChapterIndex).toBe(0);
    expect(revisit.furthestConfirmedChapterIndex).toBe(0);

    // Explicitly mark finished
    const finished = await service.saveProgress(user, 'book-river-town', {
      version: 'v1',
      activeChapterIndex: 2,
      activeParagraphIndex: 3,
      confirmChapter: true,
      markFinished: true,
    });
    expect(finished.furthestConfirmedChapterIndex).toBe(2);
    expect(finished.completedAt).not.toBeNull();

    // New book version resets prior chapter confirmation & completion so stale recaps aren't exposed
    const revised = await service.saveProgress(user, 'book-river-town', {
      version: 'v2',
      activeChapterIndex: 0,
      activeParagraphIndex: 0,
      confirmChapter: false,
    });
    expect(revised.version).toBe('v2');
    expect(revised.furthestConfirmedChapterIndex).toBe(-1);
    expect(revised.completedAt).toBeNull();
  });
});
