// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  userId: string;
  currentLevel: number;
  bio?: string;
  avatar?: string;
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark';
  textSize: 'small' | 'medium' | 'large';
  autoScroll: boolean;
  soundNotifications: boolean;
}

// Reading Level Types
export interface ReadingLevel {
  id: string;
  name: string;
  order: number;
  description: string;
  minWordCount: number;
  maxWordCount: number;
  cefrLevel: string;
}

// Passage Types
export interface Passage {
  id: string;
  title: string;
  content: string;
  levelId: string;
  level: ReadingLevel;
  estimatedReadingTime: number;
  difficultyScore: number;
  wordCount: number;
  published: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PassageMetadata {
  averageWordLength: number;
  averageSentenceLength: number;
  readabilityScore: number;
  cefrLevel: string;
}

// Practice Session Types
export interface PracticeSession {
  id: string;
  userId: string;
  passageId: string;
  passage: Passage;
  startTime: Date;
  endTime?: Date;
  speedSetting: number;
  totalWords: number;
  readingTime: number;
  wordsPerMinute: number;
  accuracyScore: number;
  comprehensionScore: number;
  completed: boolean;
  createdAt: Date;
}

// Quiz Types
export interface QuizQuestion {
  id: string;
  passageId: string;
  passage: Passage;
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation?: string;
  order: number;
  createdAt: Date;
}

export interface QuizAnswer {
  questionId: string;
  selectedAnswerIndex: number;
  isCorrect: boolean;
  timeSpent: number;
}

export interface QuizResult {
  id: string;
  sessionId: string;
  answers: QuizAnswer[];
  score: number;
  totalQuestions: number;
  completedAt: Date;
}

// Vocabulary Types
export interface VocabularyWord {
  id: string;
  word: string;
  meaning: string;
  example: string;
  partOfSpeech: string;
  difficulty: number;
  frequency: number;
  createdAt: Date;
}

export interface SavedVocabulary {
  id: string;
  userId: string;
  wordId: string;
  word: VocabularyWord;
  reviewCount: number;
  lastReviewedAt?: Date;
  savedAt: Date;
}

// Progress Types
export interface ProgressRecord {
  id: string;
  userId: string;
  levelId: string;
  level: ReadingLevel;
  sessionsCompleted: number;
  avgSpeed: number;
  avgAccuracy: number;
  avgComprehension: number;
  totalReadingTime: number;
  updatedAt: Date;
}

export interface DailyStatistics {
  date: Date;
  sessionCount: number;
  totalReadingTime: number;
  averageSpeed: number;
  wordsRead: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: Date;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Auth Types
export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// Reading Engine Types
export interface DifficultyAnalysis {
  cefrLevel: string;
  wordDifficulty: number;
  sentenceComplexity: number;
  readabilityScore: number;
  overallDifficulty: number;
}

export interface ReadabilityMetrics {
  flesch_kincaid_grade: number;
  flesch_reading_ease: number;
  gunning_fog_index: number;
}
