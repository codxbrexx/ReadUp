export interface BookChapter {
  id: string;
  order: number;
  title: string;
  paragraphs: string[];
  /** Shown ONLY once the learner has explicitly confirmed completing this chapter (spoiler-safe). */
  recapAfterChapter: string;
}

export interface GradedBook {
  id: string;
  version: string;
  band: string;
  title: string;
  author: string;
  summary: string;
  chapters: BookChapter[];
}

export const GRADED_BOOKS: GradedBook[] = [
  {
    id: 'book-river-town',
    version: 'v1',
    band: 'A2 / B1',
    title: 'The River Road Letters',
    author: 'ReadUp Originals',
    summary: 'Three linked chapters about a town library, a closed bridge, and an envelope left inside a borrowed atlas.',
    chapters: [
      {
        id: 'ch-1',
        order: 0,
        title: 'Chapter 1 · The Monday Detour',
        paragraphs: [
          'When Oak Bridge closed on Monday morning, Hannah expected an ordinary detour along River Road. Instead, the bus stopped outside the old boathouse, where Ms. Alvarez was taping a hand-lettered sign onto the library gate.',
          '“We are open as usual,” Ms. Alvarez called cheerfully, handing Hannah a damp stack of returned books. Inside the top cover of a faded river atlas, a cream envelope had slipped halfway out.',
          'Hannah tucked the atlas under her arm and promised to check the return card before closing time.',
        ],
        recapAfterChapter:
          'Chapter 1 recap: Oak Bridge closed on Monday, detouring Hannah along River Road to the library, where she found a cream envelope inside a returned river atlas.',
      },
      {
        id: 'ch-2',
        order: 1,
        title: 'Chapter 2 · The Boathouse Key',
        paragraphs: [
          'At noon, Hannah opened the cream envelope at the oak reading table. Inside lay a brass luggage tag stamped “Boathouse Locker 4” and a map sketched in blue fountain ink.',
          'Tariq recognized the handwriting immediately: it belonged to his grandfather, who had built wooden rowboats along River Road forty years earlier.',
          'Together they walked down the willow path toward the boathouse before the afternoon rain arrived.',
        ],
        recapAfterChapter:
          'Chapter 2 recap: The envelope held a brass locker key and an ink map drawn by Tariq’s grandfather, leading them to the old boathouse.',
      },
      {
        id: 'ch-3',
        order: 2,
        title: 'Chapter 3 · The Cedar Chest',
        paragraphs: [
          'Locker 4 opened with a soft click. Inside rested a dry cedar box holding three bound notebooks filled with early river depth charts and names of volunteer ferry crews.',
          'Hannah and Tariq carried the notebooks back up to Ms. Alvarez, who set them on the local-history shelf with a handwritten label.',
          'By Friday, when Oak Bridge reopened to traffic, half the town had visited the River Road display.',
        ],
        recapAfterChapter:
          'Chapter 3 recap: Locker 4 contained historical river charts in cedar notebooks, which Hannah and Tariq donated to the library’s local-history shelf.',
      },
    ],
  },
  {
    id: 'book-observatory-serial',
    version: 'v1',
    band: 'B2 / C1',
    title: 'Notes from the Hill Observatory',
    author: 'ReadUp Originals',
    summary: 'A three-part serial following an archivist comparing glass-plate star maps from 1924 with modern sky logs.',
    chapters: [
      {
        id: 'obs-1',
        order: 0,
        title: 'Chapter 1 · Glass Plates in Drawer Seven',
        paragraphs: [
          'Most visitors climbed straight to the brass dome, admiring the refractor telescope above the valley. Nadia preferred Drawer Seven in the basement archive, where wooden sleeves protected silver-gelatin glass negatives from 1924.',
          'Holding Plate 14 against the light box, she noticed a neat pencil asterisk beside a faint star cluster—an annotation omitted from the published 1925 catalog.',
        ],
        recapAfterChapter:
          'Chapter 1 recap: Archivist Nadia discovered an unpublished pencil asterisk on glass Plate 14 from 1924.',
      },
      {
        id: 'obs-2',
        order: 1,
        title: 'Chapter 2 · The Margin Ledger',
        paragraphs: [
          'Cross-checking the dome logbook for October 1924 revealed why the asterisk never reached print: three nights of coastal fog interrupted confirmation exposures.',
          'The observer had written in the margin: “Verify magnitude once western horizon clears; compare with coastal station.”',
        ],
        recapAfterChapter:
          'Chapter 2 recap: October 1924 fog prevented confirmation, leaving an unverified margin note calling for a coastal comparison.',
      },
      {
        id: 'obs-3',
        order: 2,
        title: 'Chapter 3 · Clear Sky Over the Ridge',
        paragraphs: [
          'A century later, Nadia scheduled fifteen minutes on the dome camera during a crisp autumn night and aligned the modern frame with Plate 14.',
          'Both images matched—confirming the faint variable star the 1924 observer had spotted before the fog rolled in.',
        ],
        recapAfterChapter:
          'Chapter 3 recap: Nadia confirmed the 1924 observation with a modern exposure, completing the century-old margin note.',
      },
    ],
  },
];

/**
 * Spoiler-safe recap filter (Feature 3.7): never returns recaps beyond furthestConfirmedChapterIndex.
 */
export function getAvailableRecaps(
  book: GradedBook,
  furthestConfirmedChapterIndex: number,
): BookChapter[] {
  if (furthestConfirmedChapterIndex < 0) return [];
  return book.chapters.filter((ch) => ch.order <= furthestConfirmedChapterIndex);
}

