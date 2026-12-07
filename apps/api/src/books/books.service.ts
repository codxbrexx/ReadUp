import { Inject, Injectable } from '@nestjs/common';
import type { BookProgress } from '@readup/types';
import { type Firestore, Timestamp } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { toIso, toIsoRequired } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';
import type { SaveBookProgressDto } from './books.dto';

export interface BookProgressDoc {
  bookId: string;
  version: string;
  activeChapterIndex: number;
  activeParagraphIndex: number;
  furthestConfirmedChapterIndex: number;
  completedAt: Timestamp | null;
  updatedAt: Timestamp;
}

function toBookProgress(doc: BookProgressDoc): BookProgress {
  return {
    bookId: doc.bookId,
    version: doc.version,
    activeChapterIndex: doc.activeChapterIndex,
    activeParagraphIndex: doc.activeParagraphIndex,
    furthestConfirmedChapterIndex: doc.furthestConfirmedChapterIndex,
    completedAt: toIso(doc.completedAt),
    updatedAt: toIsoRequired(doc.updatedAt),
  };
}

@Injectable()
export class BooksService {
  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}

  private collection(uid: string) {
    return this.db.collection(Collections.users).doc(uid).collection(Collections.bookProgress);
  }

  async listProgress(user: AuthUser): Promise<BookProgress[]> {
    const snapshot = await this.collection(user.uid).orderBy('updatedAt', 'desc').get();
    return snapshot.docs.map((d) => toBookProgress(d.data() as BookProgressDoc));
  }

  /**
   * Keeps active reading position distinct from furthestConfirmedChapterIndex so peeking ahead
   * never unlocks later spoilers or inflates confirmed chapter completion.
   */
  async saveProgress(user: AuthUser, bookId: string, dto: SaveBookProgressDto): Promise<BookProgress> {
    const ref = this.collection(user.uid).doc(bookId);
    return this.db.runTransaction(async (tx) => {
      const existingSnap = await tx.get(ref);
      const existing = existingSnap.exists ? (existingSnap.data() as BookProgressDoc) : null;
      const now = Timestamp.now();

      const priorConfirmed =
        existing && existing.version === dto.version ? existing.furthestConfirmedChapterIndex : -1;
      const priorCompletedAt = existing && existing.version === dto.version ? existing.completedAt : null;
      const confirmedFromAction = dto.confirmChapter ? dto.activeChapterIndex : -1;
      const furthestConfirmedChapterIndex = Math.max(priorConfirmed, confirmedFromAction);

      const doc: BookProgressDoc = {
        bookId,
        version: dto.version,
        activeChapterIndex: dto.activeChapterIndex,
        activeParagraphIndex: dto.activeParagraphIndex,
        furthestConfirmedChapterIndex,
        completedAt: dto.markFinished ? (priorCompletedAt ?? now) : priorCompletedAt,
        updatedAt: now,
      };
      tx.set(ref, doc);
      return toBookProgress(doc);
    });
  }
}
