import type { CefrLevel, LevelSlug, Recommendation, TextAnalysis } from '@readup/reading-engine';

export type { CefrLevel, LevelSlug, Recommendation, RecommendationType, TextAnalysis } from '@readup/reading-engine';

/** ISO-8601 timestamp string as serialised by the API. */
export type IsoDate = string;

export type Role = 'USER' | 'ADMIN';
export type ReadingGoal = 'SPEED' | 'COMPREHENSION' | 'BALANCED';
export type PracticeMode = 'MEASURE' | 'PACER' | 'FLASH' | 'SCROLL';
export type SessionStatus = 'IN_PROGRESS' | 'COMPLETED';

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiError {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  timestamp: IsoDate;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: Role;
  goal: ReadingGoal;
  targetWpm: number;
  dailyGoalMinutes: number;
  timezone: string;
  levelSlug: LevelSlug;
  onboarded: boolean;
  createdAt: IsoDate;
}

export interface UpdateProfileRequest {
  name?: string;
  goal?: ReadingGoal;
  targetWpm?: number;
  dailyGoalMinutes?: number;
  timezone?: string;
  levelSlug?: LevelSlug;
  completeOnboarding?: boolean;
}

export interface ReadingLevel {
  slug: LevelSlug;
  name: string;
  order: number;
  cefr: string;
  description: string;
  benchmarkWpm: number;
}

export interface PassageSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  topic: string;
  levelSlug: LevelSlug;
  cefr: CefrLevel;
  wordCount: number;
  estimatedMinutes: number;
  questionCount: number;
}

export interface GlossaryEntry {
  word: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
}

export interface PassageDetail extends PassageSummary {
  content: string;
  fleschReadingEase: number;
  fleschKincaidGrade: number;
  /** Dictionary words that occur in the passage. Keys are normalised surface forms ("cities"). */
  glossary: Record<string, GlossaryEntry>;
}

export type PassageDurationFilter = 'quick' | 'standard' | 'indepth';
export type PassageSortOption = 'default' | 'shortest' | 'longest' | 'words-asc' | 'words-desc' | 'alpha';

export interface PassageQuery {
  level?: LevelSlug;
  topic?: string;
  search?: string;
  duration?: PassageDurationFilter;
  sort?: PassageSortOption;
  ids?: string;
  page?: number;
  pageSize?: number;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
}

export interface QuizAnswer {
  questionId: string;
  selectedIndex: number;
}

export interface GradedAnswer {
  questionId: string;
  prompt: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  correct: boolean;
  explanation: string;
}

export interface QuizGrade {
  correctCount: number;
  totalQuestions: number;
  comprehension: number;
  answers: GradedAnswer[];
}

export interface StartSessionRequest {
  passageId: string;
  mode: PracticeMode;
  targetWpm?: number;
}

export interface CompleteSessionRequest {
  activeDurationMs: number;
  answers: QuizAnswer[];
}

export interface PracticeSession {
  id: string;
  passageId: string;
  passageTitle: string;
  levelSlug: LevelSlug;
  mode: PracticeMode;
  status: SessionStatus;
  targetWpm: number | null;
  wordCount: number;
  startedAt: IsoDate;
  completedAt: IsoDate | null;
  activeDurationMs: number | null;
  wpm: number | null;
  comprehension: number | null;
  effectiveWpm: number | null;
  correctCount: number | null;
  totalQuestions: number | null;
}

export interface StartedSession extends PracticeSession {
  readingText: string;
  questions: QuizQuestion[];
}

export interface SessionResult {
  session: PracticeSession;
  grade: QuizGrade;
  recommendation: Recommendation;
  /** Present when the recommendation is LEVEL_UP. */
  nextLevel: ReadingLevel | null;
}

export interface ProgressSummary {
  totalSessions: number;
  totalWords: number;
  totalMinutes: number;
  averageWpm: number;
  bestWpm: number;
  averageComprehension: number;
  averageEffectiveWpm: number;
  currentStreak: number;
  longestStreak: number;
  today: { minutes: number; sessions: number; goalMinutes: number };
}

export interface TrendPoint {
  sessionId: string;
  completedAt: IsoDate;
  passageTitle: string;
  wpm: number;
  comprehension: number;
  effectiveWpm: number;
}

export interface ActivityDay {
  date: string;
  minutes: number;
  sessions: number;
}

export interface LevelStats {
  levelSlug: LevelSlug;
  sessions: number;
  averageWpm: number;
  averageComprehension: number;
}

export interface ProgressOverview {
  summary: ProgressSummary;
  trend: TrendPoint[];
  activity: ActivityDay[];
  levels: LevelStats[];
  recommendation: Recommendation;
}

export interface DictionaryWord extends GlossaryEntry {
  cefr: CefrLevel | null;
}

export interface SavedWord extends GlossaryEntry {
  id: string;
  box: number;
  nextReviewAt: IsoDate;
  reviewCount: number;
  correctCount: number;
  sourcePassageId: string | null;
  createdAt: IsoDate;
}

export interface SavedWordList {
  items: SavedWord[];
  stats: { total: number; due: number; mastered: number };
}

export interface SaveWordRequest {
  word: string;
  sourcePassageId?: string;
}

export interface ReviewRequest {
  correct: boolean;
}

export interface AdminStats {
  users: number;
  publishedPassages: number;
  draftPassages: number;
  completedSessions: number;
  dictionaryWords: number;
}

export interface AdminQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AdminPassageListItem extends PassageSummary {
  published: boolean;
  updatedAt: IsoDate;
}

export interface AdminPassage extends PassageSummary {
  content: string;
  published: boolean;
  questions: AdminQuestion[];
  analysis: TextAnalysis;
  createdAt: IsoDate;
  updatedAt: IsoDate;
}

export interface AdminPassageInput {
  title: string;
  summary: string;
  topic: string;
  content: string;
  /** Omit to use the level suggested by the difficulty engine. */
  levelSlug?: LevelSlug;
  published: boolean;
  questions: Array<Omit<AdminQuestion, 'id'> & { id?: string }>;
}

export interface DictionaryWordInput {
  word: string;
  partOfSpeech: string;
  meaning: string;
  example: string;
  cefr?: CefrLevel | null;
}

export interface HealthStatus {
  status: 'ok' | 'degraded';
  firestore: 'up' | 'down';
  timestamp: IsoDate;
}

export type ComprehensionActivityType =
  | 'LITERAL'
  | 'INFERENCE'
  | 'SEQUENCE'
  | 'SUMMARY'
  | 'COMPARE'
  | 'EXHIBIT';
export type ComprehensionSupportMode = 'INDEPENDENT' | 'SUPPORTED';

export interface ComprehensionAttempt {
  id: string;
  attemptId: string;
  activityType: ComprehensionActivityType;
  itemId: string;
  itemVersion: string;
  band: string;
  title: string;
  supportMode: ComprehensionSupportMode;
  passed: boolean;
  scoreLabel: string;
  details: Record<string, unknown>;
  createdAt: IsoDate;
}

export interface CreateComprehensionAttemptRequest {
  attemptId: string;
  activityType: ComprehensionActivityType;
  itemId: string;
  itemVersion: string;
  band: string;
  title: string;
  supportMode: ComprehensionSupportMode;
  passed: boolean;
  scoreLabel: string;
  details?: Record<string, unknown>;
}

export interface ComprehensionSummary {
  totalAttempts: number;
  independentPasses: number;
  supportedPasses: number;
  byType: Record<ComprehensionActivityType, number>;
  recent: ComprehensionAttempt[];
}

export interface BookProgress {
  bookId: string;
  version: string;
  activeChapterIndex: number;
  activeParagraphIndex: number;
  /** Highest chapter explicitly confirmed as finished; peeking ahead does not raise this. */
  furthestConfirmedChapterIndex: number;
  completedAt: IsoDate | null;
  updatedAt: IsoDate;
}

export interface SaveBookProgressRequest {
  version: string;
  activeChapterIndex: number;
  activeParagraphIndex: number;
  /** True only when the learner explicitly confirms finishing the active chapter. */
  confirmChapter?: boolean;
  /** True only when the learner explicitly marks the entire book finished. */
  markFinished?: boolean;
}

export type FluencyRunKind = 'PHRASE_REREAD' | 'ORAL_PRACTICE';

export interface FluencyRun {
  id: string;
  runId: string;
  packId: string;
  title: string;
  band: string;
  kind: FluencyRunKind;
  passNumber: number;
  durationMs: number;
  replays: number;
  comprehensionCorrect: boolean;
  /** True when the run was on an unseen transfer passage rather than a repeated passage. */
  isTransfer: boolean;
  createdAt: IsoDate;
}

export interface RecordFluencyRunRequest {
  runId: string;
  packId: string;
  title: string;
  band: string;
  kind: FluencyRunKind;
  passNumber: number;
  durationMs: number;
  replays: number;
  comprehensionCorrect: boolean;
  isTransfer: boolean;
}

export interface FluencySummary {
  totalRuns: number;
  repeatedRuns: number;
  transferRuns: number;
  oralRuns: number;
  recent: FluencyRun[];
}

export type HabitGoalKind = 'MINUTES' | 'ACTIVITIES' | 'DAYS';
export type HabitStrand = 'READING' | 'COMPREHENSION' | 'FLUENCY' | 'SPELLING' | 'VOCABULARY' | 'BOOKS';

export interface HabitGoalConfig {
  version: number;
  goalKind: HabitGoalKind;
  targetValue: number;
  eligibleStrands: HabitStrand[];
  paused: boolean;
  hideStreak: boolean;
  timezone: string;
  /** Timestamp when the current target takes effect (prospective rule changes). */
  effectiveAt: IsoDate;
  updatedAt: IsoDate;
}

export interface UpdateHabitGoalRequest {
  goalKind: HabitGoalKind;
  targetValue: number;
  eligibleStrands: HabitStrand[];
  paused: boolean;
  hideStreak: boolean;
  timezone: string;
}

export interface HabitEvent {
  eventId: string;
  strand: HabitStrand;
  minutes: number;
  localDate: string;
  label: string;
  createdAt: IsoDate;
}

export interface RecordHabitEventRequest {
  eventId: string;
  strand: HabitStrand;
  minutes: number;
  localDate: string;
  label: string;
}

export interface HabitSummary {
  config: HabitGoalConfig;
  todayLocalDate: string;
  todayEligibleMinutes: number;
  todayEligibleActivities: number;
  weeklyMinutes: number;
  weeklyActivities: number;
  daysSinceLastActive: number | null;
  recentEvents: HabitEvent[];
}
