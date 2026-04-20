export interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN' | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthLoginResponse {
  access_token: string;
  user: AuthUser;
}

export type AuthRegisterResponse = AuthUser;

export interface ReadingLevel {
  id: string;
  name: string;
  order: number;
  description: string;
  cefrLevel?: string;
}

export interface Passage {
  id: string;
  title: string;
  content: string;
  levelId: string;
  wordCount: number;
  difficultyScore?: number;
  published?: boolean;
  createdAt?: string;
  level?: ReadingLevel;
}

export interface QuizQuestion {
  id: string;
  passageId: string;
  questionText: string;
  options: string[];
}

export interface QuizSubmissionAnswer {
  questionId: string;
  answer: string;
}

export interface QuizSubmissionResponse {
  correctCount: number;
  totalQuestions: number;
  scorePercentage: number;
}

export interface PracticeSession {
  id: string;
  userId?: string;
  passageId: string;
  passage?: Passage;
  startTime: string;
  endTime?: string | null;
  wordsPerMinute?: number | null;
  accuracyScore?: number | null;
  comprehensionScore?: number | null;
  readingTime?: number | null;
  totalWords?: number | null;
  completed?: boolean;
  createdAt?: string;
}

export interface ProgressRecord {
  id: string;
  userId: string;
  levelId: string;
  level?: ReadingLevel;
  sessionsCompleted: number;
  avgSpeed: number;
  avgAccuracy: number;
  updatedAt: string;
}

export interface VocabularyWord {
  id: string;
  word: string;
  meaning: string;
  example?: string;
  partOfSpeech?: string;
  difficulty?: number;
  difficultyLevel?: string;
  frequency?: number;
  createdAt?: string;
}

export interface SavedVocabularyEntry {
  id: string;
  userId?: string;
  wordId?: string;
  vocabularyWordId?: string;
  word?: VocabularyWord;
  reviewCount?: number;
  savedAt?: string;
  createdAt?: string;
}
