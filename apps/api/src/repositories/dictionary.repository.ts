import { Inject, Injectable } from '@nestjs/common';
import { type CefrLevel, lemmaCandidates, segmentText } from '@readup/reading-engine';
import type { DictionaryWord, GlossaryEntry } from '@readup/types';
import type { Firestore, Timestamp } from 'firebase-admin/firestore';
import { isAlreadyExists, TtlCache } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';

export interface DictionaryDoc {
  word: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  cefr: CefrLevel | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** Dictionary words are their own document ids, e.g. `dictionary/harvest`. */
export const DICTIONARY_WORD_PATTERN = /^[a-z][a-z'-]{0,39}$/;

export function toDictionaryWord(doc: DictionaryDoc): DictionaryWord {
  return {
    word: doc.word,
    partOfSpeech: doc.partOfSpeech,
    meaning: doc.meaning,
    example: doc.example,
    cefr: doc.cefr,
  };
}

function toGlossaryEntry(doc: DictionaryDoc): GlossaryEntry {
  return { word: doc.word, partOfSpeech: doc.partOfSpeech, meaning: doc.meaning, example: doc.example };
}

@Injectable()
export class DictionaryRepository {
  private readonly cache = new TtlCache<Map<string, DictionaryDoc>>(5 * 60_000);

  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}

  private collection() {
    return this.db.collection(Collections.dictionary);
  }

  all(): Promise<Map<string, DictionaryDoc>> {
    return this.cache.get(async () => {
      const snapshot = await this.collection().get();
      return new Map(snapshot.docs.map((d) => [d.id, d.data() as DictionaryDoc]));
    });
  }

  /** Finds the dictionary entry for any inflected form ("harvests" → "harvest"). */
  async findByForm(raw: string): Promise<DictionaryDoc | null> {
    const dictionary = await this.all();
    for (const candidate of lemmaCandidates(raw)) {
      const entry = dictionary.get(candidate);
      if (entry) return entry;
    }
    return null;
  }

  /** Dictionary words occurring in a text, keyed by the normalised surface form. */
  async glossaryFor(content: string): Promise<Record<string, GlossaryEntry>> {
    const dictionary = await this.all();
    const glossary: Record<string, GlossaryEntry> = {};
    const forms = new Set(segmentText(content).tokens.map((token) => token.normalized));
    for (const form of forms) {
      if (!form) continue;
      const entry = lemmaCandidates(form)
        .map((candidate) => dictionary.get(candidate))
        .find(Boolean);
      if (entry) glossary[form] = toGlossaryEntry(entry);
    }
    return glossary;
  }

  async get(word: string): Promise<DictionaryDoc | null> {
    const snapshot = await this.collection().doc(word).get();
    return snapshot.exists ? (snapshot.data() as DictionaryDoc) : null;
  }

  /** Returns false if the word already exists. */
  async create(doc: DictionaryDoc): Promise<boolean> {
    try {
      await this.collection().doc(doc.word).create(doc);
      this.cache.invalidate();
      return true;
    } catch (error) {
      if (isAlreadyExists(error)) return false;
      throw error;
    }
  }

  async set(doc: DictionaryDoc): Promise<void> {
    await this.collection().doc(doc.word).set(doc);
    this.cache.invalidate();
  }

  async delete(word: string): Promise<void> {
    await this.collection().doc(word).delete();
    this.cache.invalidate();
  }

  async count(): Promise<number> {
    return (await this.collection().count().get()).data().count;
  }
}
