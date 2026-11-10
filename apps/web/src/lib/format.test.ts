import { formatClock, formatDuration, formatRelativeDay, levelName, pluralize } from './format';

describe('formatClock', () => {
  it.each([
    [0, '00:00'],
    [999, '00:00'],
    [61_000, '01:01'],
    [3_599_000, '59:59'],
    [3_661_000, '1:01:01'],
    [-5, '00:00'],
  ])('%i ms → %s', (ms, expected) => {
    expect(formatClock(ms)).toBe(expected);
  });
});

describe('formatDuration', () => {
  it.each([
    [45_000, '45 s'],
    [90_000, '2 min'],
    [3_600_000, '1 h'],
    [4_800_000, '1 h 20 min'],
  ])('%i ms → %s', (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });
});

describe('formatRelativeDay', () => {
  const now = new Date(2026, 2, 10, 15, 0);

  it('describes days relative to today, ignoring the time of day', () => {
    expect(formatRelativeDay(new Date(2026, 2, 10, 1, 0).toISOString(), now)).toBe('today');
    expect(formatRelativeDay(new Date(2026, 2, 11, 23, 0).toISOString(), now)).toBe('tomorrow');
    expect(formatRelativeDay(new Date(2026, 2, 14, 9, 0).toISOString(), now)).toBe('in 4 days');
    expect(formatRelativeDay(new Date(2026, 2, 8, 9, 0).toISOString(), now)).toBe('2 days ago');
  });
});

describe('levelName and pluralize', () => {
  it('names levels', () => {
    expect(levelName('intermediate')).toBe('Intermediate');
  });

  it('pluralizes with an optional irregular form', () => {
    expect(pluralize(1, 'word')).toBe('1 word');
    expect(pluralize(2, 'word')).toBe('2 words');
    expect(pluralize(1_250, 'quiz', 'quizzes')).toBe('1,250 quizzes');
  });
});
