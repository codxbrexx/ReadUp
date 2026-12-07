import { GRADED_BOOKS, getAvailableRecaps } from './books-data';

describe('books-data (Phase 3.7 Long-Form Continuity)', () => {
  it('provides graded multi-chapter books with ordered chapters and recaps', () => {
    expect(GRADED_BOOKS.length).toBeGreaterThanOrEqual(2);
    for (const book of GRADED_BOOKS) {
      expect(book.chapters.length).toBeGreaterThanOrEqual(3);
      book.chapters.forEach((chapter, index) => {
        expect(chapter.order).toBe(index);
        expect(chapter.paragraphs.length).toBeGreaterThanOrEqual(2);
        expect(chapter.recapAfterChapter.trim().length).toBeGreaterThan(10);
      });
    }
  });

  it('enforces spoiler-safe recaps strictly anchored to furthestConfirmedChapterIndex', () => {
    const book = GRADED_BOOKS[0]!;
    expect(getAvailableRecaps(book, -1)).toEqual([]);

    const afterCh1 = getAvailableRecaps(book, 0);
    expect(afterCh1.map((c) => c.id)).toEqual([book.chapters[0]!.id]);

    const afterCh2 = getAvailableRecaps(book, 1);
    expect(afterCh2.map((c) => c.id)).toEqual([book.chapters[0]!.id, book.chapters[1]!.id]);

    const afterCh3 = getAvailableRecaps(book, 2);
    expect(afterCh3.map((c) => c.id)).toEqual(book.chapters.map((c) => c.id));
  });
});

