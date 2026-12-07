import { Injectable, NotFoundException } from '@nestjs/common';
import { READING_LEVELS } from '@readup/reading-engine';
import type { Paginated, PassageDetail, PassageSummary, QuizQuestion } from '@readup/types';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { paginate, toDate } from '../common/utils/firestore';
import { DictionaryRepository } from '../repositories/dictionary.repository';
import {
  type PassageRecord,
  PassagesRepository,
  toPassageSummary,
} from '../repositories/passages.repository';
import { SessionsRepository } from '../repositories/sessions.repository';
import { UsersService } from '../users/users.service';
import type { PassageQueryDto } from './dto/passages.dto';
import { toPublicQuestion } from './quiz-grading';

const levelOrder = new Map(READING_LEVELS.map((level) => [level.slug, level.order]));

function byLevelThenTitle(a: PassageRecord, b: PassageRecord): number {
  return (
    (levelOrder.get(a.doc.levelSlug) ?? 0) - (levelOrder.get(b.doc.levelSlug) ?? 0) ||
    a.doc.title.localeCompare(b.doc.title)
  );
}

@Injectable()
export class PassagesService {
  constructor(
    private readonly passages: PassagesRepository,
    private readonly dictionary: DictionaryRepository,
    private readonly sessions: SessionsRepository,
    private readonly users: UsersService,
  ) {}

  async list(query: PassageQueryDto): Promise<Paginated<PassageSummary>> {
    const search = query.search?.toLowerCase();
    const topic = query.topic?.toLowerCase();
    const idFilter = query.ids
      ? new Set(
          query.ids
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean),
        )
      : null;

    const matches = (await this.passages.published())
      .filter((p) => !idFilter || idFilter.has(p.id))
      .filter((p) => !query.level || p.doc.levelSlug === query.level)
      .filter((p) => !topic || p.doc.topic.toLowerCase() === topic)
      .filter((p) => {
        if (!query.duration) return true;
        if (query.duration === 'quick') return p.doc.estimatedMinutes <= 2;
        if (query.duration === 'standard') return p.doc.estimatedMinutes >= 3 && p.doc.estimatedMinutes <= 4;
        return p.doc.estimatedMinutes >= 5;
      })
      .filter(
        (p) =>
          !search ||
          [p.doc.title, p.doc.summary, p.doc.topic].some((field) => field.toLowerCase().includes(search)),
      )
      .sort((a, b) => {
        switch (query.sort) {
          case 'shortest':
            return a.doc.estimatedMinutes - b.doc.estimatedMinutes || byLevelThenTitle(a, b);
          case 'longest':
            return b.doc.estimatedMinutes - a.doc.estimatedMinutes || byLevelThenTitle(a, b);
          case 'words-asc':
            return a.doc.wordCount - b.doc.wordCount || byLevelThenTitle(a, b);
          case 'words-desc':
            return b.doc.wordCount - a.doc.wordCount || byLevelThenTitle(a, b);
          case 'alpha':
            return a.doc.title.localeCompare(b.doc.title);
          default:
            return byLevelThenTitle(a, b);
        }
      });
    const page = paginate(matches, query.page, query.pageSize);
    return { ...page, items: page.items.map(toPassageSummary) };
  }

  async topics(): Promise<string[]> {
    const topics = new Set((await this.passages.published()).map((p) => p.doc.topic));
    return [...topics].sort((a, b) => a.localeCompare(b));
  }

  private async requirePublished(id: string): Promise<PassageRecord> {
    const record = (await this.passages.published()).find((p) => p.id === id);
    if (!record) throw new NotFoundException('Passage not found.');
    return record;
  }

  async detail(id: string): Promise<PassageDetail> {
    const record = await this.requirePublished(id);
    return {
      ...toPassageSummary(record),
      content: record.doc.content,
      fleschReadingEase: record.doc.fleschReadingEase,
      fleschKincaidGrade: record.doc.fleschKincaidGrade,
      glossary: await this.dictionary.glossaryFor(record.doc.content),
    };
  }

  async questions(id: string): Promise<QuizQuestion[]> {
    await this.requirePublished(id);
    return (await this.passages.getQuestions(id)).map(toPublicQuestion);
  }

  /**
   * Next passage at the user's level: the first one never completed, otherwise the one
   * read least recently. Falls back to any published passage if the level is empty.
   */
  async recommended(user: AuthUser): Promise<PassageSummary | null> {
    const profile = await this.users.getOrCreate(user);
    const published = (await this.passages.published()).sort(byLevelThenTitle);
    const atLevel = published.filter((p) => p.doc.levelSlug === profile.levelSlug);
    const candidates = atLevel.length > 0 ? atLevel : published;
    if (candidates.length === 0) return null;

    const lastRead = new Map<string, number>();
    for (const session of await this.sessions.listCompleted(user.uid)) {
      if (!lastRead.has(session.doc.passageId)) {
        lastRead.set(session.doc.passageId, toDate(session.doc.completedAt).getTime());
      }
    }

    const unread = candidates.find((p) => !lastRead.has(p.id));
    if (unread) return toPassageSummary(unread);
    const leastRecent = [...candidates].sort(
      (a, b) => (lastRead.get(a.id) ?? 0) - (lastRead.get(b.id) ?? 0),
    )[0];
    return leastRecent ? toPassageSummary(leastRecent) : null;
  }
}
