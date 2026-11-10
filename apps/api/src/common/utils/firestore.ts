import { Timestamp } from 'firebase-admin/firestore';

export function toIso(value: Timestamp | Date | null | undefined): string | null {
  if (!value) return null;
  return (value instanceof Timestamp ? value.toDate() : value).toISOString();
}

export function toIsoRequired(value: Timestamp | Date): string {
  return (value instanceof Timestamp ? value.toDate() : value).toISOString();
}

export function toDate(value: Timestamp | Date): Date {
  return value instanceof Timestamp ? value.toDate() : value;
}

/** gRPC status code Firestore uses when `create()` targets an existing document. */
export const ALREADY_EXISTS = 6;

export function isAlreadyExists(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: unknown }).code === ALREADY_EXISTS;
}

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total: items.length, page, pageSize };
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'passage'
  );
}

/** Simple time-based memo used for small, read-mostly collections (library, dictionary). */
export class TtlCache<T> {
  private value: T | undefined;
  private expiresAt = 0;
  private pending: Promise<T> | undefined;

  constructor(private readonly ttlMs: number) {}

  async get(load: () => Promise<T>): Promise<T> {
    if (this.value !== undefined && Date.now() < this.expiresAt) return this.value;
    this.pending ??= load()
      .then((value) => {
        this.value = value;
        this.expiresAt = Date.now() + this.ttlMs;
        return value;
      })
      .finally(() => {
        this.pending = undefined;
      });
    return this.pending;
  }

  invalidate(): void {
    this.value = undefined;
    this.expiresAt = 0;
  }
}
