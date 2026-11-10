import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { isMastered, scheduleReview } from '@readup/reading-engine';
import type { DictionaryWord, SavedWord, SavedWordList } from '@readup/types';
import { type Firestore, Timestamp } from 'firebase-admin/firestore';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { toIsoRequired } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';
import { DictionaryRepository, toDictionaryWord } from '../repositories/dictionary.repository';
import type { SaveWordDto } from './vocabulary.dto';

export interface SavedWordDoc {
  word: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  sourcePassageId: string | null;
  box: number;
  nextReviewAt: Timestamp;
  reviewCount: number;
  correctCount: number;
  lastReviewedAt: Timestamp | null;
  createdAt: Timestamp;
}

export const REVIEW_ROUND_SIZE = 20;

function toSavedWord(id: string, doc: SavedWordDoc): SavedWord {
  return {
    id,
    word: doc.word,
    partOfSpeech: doc.partOfSpeech,
    meaning: doc.meaning,
    example: doc.example,
    box: doc.box,
    nextReviewAt: toIsoRequired(doc.nextReviewAt),
    reviewCount: doc.reviewCount,
    correctCount: doc.correctCount,
    sourcePassageId: doc.sourcePassageId,
    createdAt: toIsoRequired(doc.createdAt),
  };
}

@Injectable()
export class VocabularyService {
  constructor(
    @Inject(FIRESTORE) private readonly db: Firestore,
    private readonly dictionary: DictionaryRepository,
  ) {}

  /** Saved words live under the user (`users/{uid}/savedWords/{word}`), so the word is the id. */
  private saved(uid: string) {
    return this.db.collection(Collections.users).doc(uid).collection(Collections.savedWords);
  }

  async lookup(raw: string): Promise<DictionaryWord> {
    const entry = await this.dictionary.findByForm(raw);
    if (!entry) throw new NotFoundException(`"${raw}" is not in the dictionary yet.`);
    return toDictionaryWord(entry);
  }

  async list(user: AuthUser): Promise<SavedWordList> {
    const snapshot = await this.saved(user.uid).orderBy('createdAt', 'desc').get();
    const items = snapshot.docs.map((d) => toSavedWord(d.id, d.data() as SavedWordDoc));
    const now = Date.now();
    return {
      items,
      stats: {
        total: items.length,
        due: items.filter((w) => new Date(w.nextReviewAt).getTime() <= now).length,
        mastered: items.filter((w) => isMastered(w.box)).length,
      },
    };
  }

  /** Idempotent: saving a word twice keeps its review history. New words are due immediately. */
  async save(user: AuthUser, dto: SaveWordDto): Promise<SavedWord> {
    const entry = await this.dictionary.findByForm(dto.word);
    if (!entry) throw new NotFoundException(`"${dto.word}" is not in the dictionary yet.`);

    const ref = this.saved(user.uid).doc(entry.word);
    return this.db.runTransaction(async (tx) => {
      const existing = await tx.get(ref);
      if (existing.exists) return toSavedWord(ref.id, existing.data() as SavedWordDoc);

      const now = Timestamp.now();
      const doc: SavedWordDoc = {
        word: entry.word,
        partOfSpeech: entry.partOfSpeech,
        meaning: entry.meaning,
        example: entry.example,
        sourcePassageId: dto.sourcePassageId ?? null,
        box: 1,
        nextReviewAt: now,
        reviewCount: 0,
        correctCount: 0,
        lastReviewedAt: null,
        createdAt: now,
      };
      tx.create(ref, doc);
      return toSavedWord(ref.id, doc);
    });
  }

  async remove(user: AuthUser, id: string): Promise<void> {
    await this.saved(user.uid).doc(id).delete();
  }

  async due(user: AuthUser): Promise<SavedWord[]> {
    const snapshot = await this.saved(user.uid)
      .where('nextReviewAt', '<=', Timestamp.now())
      .orderBy('nextReviewAt', 'asc')
      .limit(REVIEW_ROUND_SIZE)
      .get();
    return snapshot.docs.map((d) => toSavedWord(d.id, d.data() as SavedWordDoc));
  }

  async review(user: AuthUser, id: string, correct: boolean): Promise<SavedWord> {
    const ref = this.saved(user.uid).doc(id);
    return this.db.runTransaction(async (tx) => {
      const snapshot = await tx.get(ref);
      if (!snapshot.exists) throw new NotFoundException('Saved word not found.');
      const current = snapshot.data() as SavedWordDoc;

      const now = new Date();
      const schedule = scheduleReview(current.box, correct, now);
      const updated: SavedWordDoc = {
        ...current,
        box: schedule.box,
        nextReviewAt: Timestamp.fromDate(schedule.nextReviewAt),
        reviewCount: current.reviewCount + 1,
        correctCount: current.correctCount + (correct ? 1 : 0),
        lastReviewedAt: Timestamp.fromDate(now),
      };
      tx.set(ref, updated);
      return toSavedWord(ref.id, updated);
    });
  }
}
