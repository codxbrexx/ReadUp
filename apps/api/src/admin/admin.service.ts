import { randomUUID } from 'node:crypto';
import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { analyzeText, type TextAnalysis } from '@readup/reading-engine';
import type { AdminPassage, AdminPassageListItem, AdminStats, DictionaryWord } from '@readup/types';
import { type Firestore, Timestamp } from 'firebase-admin/firestore';
import { slugify, toIsoRequired } from '../common/utils/firestore';
import { Collections, FIRESTORE } from '../firebase/firebase';
import { DictionaryRepository, toDictionaryWord } from '../repositories/dictionary.repository';
import {
  type PassageDoc,
  type PassageRecord,
  PassagesRepository,
  type StoredQuestion,
  toPassageSummary,
} from '../repositories/passages.repository';
import { SessionsRepository } from '../repositories/sessions.repository';
import { type AdminPassageDto, type DictionaryWordDto, MIN_PUBLISHED_QUESTIONS } from './admin.dto';

function toAdminPassage(record: PassageRecord, questions: StoredQuestion[]): AdminPassage {
  return {
    ...toPassageSummary(record),
    content: record.doc.content,
    published: record.doc.published,
    questions,
    analysis: analyzeText(record.doc.content),
    createdAt: toIsoRequired(record.doc.createdAt),
    updatedAt: toIsoRequired(record.doc.updatedAt),
  };
}

@Injectable()
export class AdminService {
  constructor(
    @Inject(FIRESTORE) private readonly db: Firestore,
    private readonly passages: PassagesRepository,
    private readonly dictionary: DictionaryRepository,
    private readonly sessions: SessionsRepository,
  ) {}

  async stats(): Promise<AdminStats> {
    const [users, publishedPassages, draftPassages, completedSessions, dictionaryWords] = await Promise.all([
      this.db
        .collection(Collections.users)
        .count()
        .get()
        .then((s) => s.data().count),
      this.passages.count(true),
      this.passages.count(false),
      this.sessions.countCompleted(),
      this.dictionary.count(),
    ]);
    return { users, publishedPassages, draftPassages, completedSessions, dictionaryWords };
  }

  analyze(content: string): TextAnalysis {
    return analyzeText(content);
  }

  // ── Passages ────────────────────────────────────────────────────────────

  async listPassages(search?: string): Promise<AdminPassageListItem[]> {
    const needle = search?.toLowerCase();
    return (await this.passages.all())
      .filter((p) => !needle || [p.doc.title, p.doc.topic].some((field) => field.toLowerCase().includes(needle)))
      .sort((a, b) => b.doc.updatedAt.toMillis() - a.doc.updatedAt.toMillis())
      .map((record) => ({
        ...toPassageSummary(record),
        published: record.doc.published,
        updatedAt: toIsoRequired(record.doc.updatedAt),
      }));
  }

  async getPassage(id: string): Promise<AdminPassage> {
    const record = await this.passages.get(id);
    if (!record) throw new NotFoundException('Passage not found.');
    return toAdminPassage(record, await this.passages.getQuestions(id));
  }

  async createPassage(dto: AdminPassageDto): Promise<AdminPassage> {
    const id = await this.uniqueSlug(dto.title);
    return this.writePassage(id, dto, Timestamp.now());
  }

  async updatePassage(id: string, dto: AdminPassageDto): Promise<AdminPassage> {
    const existing = await this.passages.get(id);
    if (!existing) throw new NotFoundException('Passage not found.');
    return this.writePassage(id, dto, existing.doc.createdAt);
  }

  /** Reading history references passages, so only never-read passages can be removed. */
  async deletePassage(id: string): Promise<void> {
    if (!(await this.passages.exists(id))) throw new NotFoundException('Passage not found.');
    if (await this.sessions.existsForPassage(id)) {
      throw new ConflictException('This passage has reading history. Unpublish it instead of deleting it.');
    }
    await this.passages.delete(id);
  }

  private async writePassage(id: string, dto: AdminPassageDto, createdAt: Timestamp): Promise<AdminPassage> {
    const questions = this.normaliseQuestions(dto);
    const analysis = analyzeText(dto.content);
    const doc: PassageDoc = {
      title: dto.title,
      summary: dto.summary,
      topic: dto.topic,
      content: dto.content,
      levelSlug: dto.levelSlug ?? analysis.suggestedLevel,
      published: dto.published,
      wordCount: analysis.wordCount,
      sentenceCount: analysis.sentenceCount,
      fleschReadingEase: analysis.fleschReadingEase,
      fleschKincaidGrade: analysis.fleschKincaidGrade,
      cefr: analysis.cefr,
      estimatedMinutes: analysis.estimatedMinutes,
      questionCount: questions.length,
      createdAt,
      updatedAt: Timestamp.now(),
    };
    await this.passages.save(id, doc, questions);
    return toAdminPassage({ id, doc }, questions);
  }

  private normaliseQuestions(dto: AdminPassageDto): StoredQuestion[] {
    if (dto.published && dto.questions.length < MIN_PUBLISHED_QUESTIONS) {
      throw new UnprocessableEntityException(
        `A published passage needs at least ${MIN_PUBLISHED_QUESTIONS} questions.`,
      );
    }
    const seen = new Set<string>();
    return dto.questions.map((question, index) => {
      if (question.correctIndex >= question.options.length) {
        throw new UnprocessableEntityException(`Question ${index + 1}: the correct answer is not one of the options.`);
      }
      if (new Set(question.options.map((o) => o.toLowerCase())).size !== question.options.length) {
        throw new UnprocessableEntityException(`Question ${index + 1}: options must be different from each other.`);
      }
      const id = question.id && !seen.has(question.id) ? question.id : randomUUID().slice(0, 8);
      seen.add(id);
      return {
        id,
        prompt: question.prompt,
        options: question.options,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
      };
    });
  }

  private async uniqueSlug(title: string): Promise<string> {
    const base = slugify(title);
    for (let suffix = 1; suffix <= 50; suffix++) {
      const candidate = suffix === 1 ? base : `${base}-${suffix}`;
      if (!(await this.passages.exists(candidate))) return candidate;
    }
    return `${base}-${randomUUID().slice(0, 8)}`;
  }

  // ── Dictionary ──────────────────────────────────────────────────────────

  async listWords(search?: string): Promise<DictionaryWord[]> {
    const needle = search?.toLowerCase();
    return [...(await this.dictionary.all()).values()]
      .filter((entry) => !needle || entry.word.includes(needle) || entry.meaning.toLowerCase().includes(needle))
      .sort((a, b) => a.word.localeCompare(b.word))
      .map(toDictionaryWord);
  }

  async createWord(dto: DictionaryWordDto): Promise<DictionaryWord> {
    const now = Timestamp.now();
    const doc = { ...dto, cefr: dto.cefr ?? null, createdAt: now, updatedAt: now };
    if (!(await this.dictionary.create(doc))) {
      throw new ConflictException(`"${dto.word}" is already in the dictionary.`);
    }
    return toDictionaryWord(doc);
  }

  async updateWord(word: string, dto: DictionaryWordDto): Promise<DictionaryWord> {
    const existing = await this.dictionary.get(word);
    if (!existing) throw new NotFoundException('Word not found.');
    if (dto.word !== word) {
      throw new UnprocessableEntityException('A word cannot be renamed. Delete it and add the new spelling.');
    }
    const doc = { ...dto, cefr: dto.cefr ?? null, createdAt: existing.createdAt, updatedAt: Timestamp.now() };
    await this.dictionary.set(doc);
    return toDictionaryWord(doc);
  }

  async deleteWord(word: string): Promise<void> {
    if (!(await this.dictionary.get(word))) throw new NotFoundException('Word not found.');
    await this.dictionary.delete(word);
  }
}
