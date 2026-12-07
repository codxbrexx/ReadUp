import type {
  AdminPassage,
  AdminPassageInput,
  AdminPassageListItem,
  AdminStats,
  BookProgress,
  CompleteSessionRequest,
  ComprehensionAttempt,
  ComprehensionSummary,
  CreateComprehensionAttemptRequest,
  DictionaryWord,
  DictionaryWordInput,
  FluencyRun,
  FluencySummary,
  HabitEvent,
  HabitGoalConfig,
  HabitSummary,
  Paginated,
  PassageDetail,
  PassageQuery,
  PassageSummary,
  PracticeSession,
  ProgressOverview,
  QuizQuestion,
  ReadingLevel,
  RecordFluencyRunRequest,
  RecordHabitEventRequest,
  SaveBookProgressRequest,
  SavedWord,
  SavedWordList,
  SessionResult,
  StartSessionRequest,
  StartedSession,
  TextAnalysis,
  UpdateHabitGoalRequest,
  UpdateProfileRequest,
  UserProfile,
} from '@readup/types';
import { ApiError, apiRequest } from './api-client';

const id = encodeURIComponent;

/** One function per API endpoint, typed against the shared contract in @readup/types. */
export const api = {
  levels: () => apiRequest<ReadingLevel[]>('/levels'),

  me: () => apiRequest<UserProfile>('/users/me'),
  updateMe: (body: UpdateProfileRequest) => apiRequest<UserProfile>('/users/me', { method: 'PATCH', body }),

  passages: (query: PassageQuery) =>
    apiRequest<Paginated<PassageSummary>>('/passages', { query: { ...query } }),
  topics: () => apiRequest<string[]>('/passages/topics'),
  recommended: () => apiRequest<{ passage: PassageSummary | null }>('/passages/recommended'),
  passage: async (passageId: string) => {
    const data = await apiRequest<PassageDetail>(`/passages/${id(passageId)}`);
    if (!data || typeof data.content !== 'string') {
      throw new ApiError(200, 'Unexpected response from the ReadUp server. Passage content is missing.');
    }
    return data;
  },
  questions: (passageId: string) => apiRequest<QuizQuestion[]>(`/passages/${id(passageId)}/questions`),

  startSession: (body: StartSessionRequest) =>
    apiRequest<StartedSession>('/practice/sessions', { method: 'POST', body }),
  completeSession: (sessionId: string, body: CompleteSessionRequest) =>
    apiRequest<SessionResult>(`/practice/sessions/${id(sessionId)}/complete`, { method: 'POST', body }),
  sessions: (page: number, pageSize = 10) =>
    apiRequest<Paginated<PracticeSession>>('/practice/sessions', { query: { page, pageSize } }),

  progress: () => apiRequest<ProgressOverview>('/progress'),

  lookup: (word: string) => apiRequest<DictionaryWord>('/vocabulary/lookup', { query: { word } }),
  savedWords: () => apiRequest<SavedWordList>('/vocabulary/saved'),
  saveWord: (word: string, sourcePassageId?: string) =>
    apiRequest<SavedWord>('/vocabulary/saved', { method: 'POST', body: { word, sourcePassageId } }),
  removeWord: (wordId: string) => apiRequest<void>(`/vocabulary/saved/${id(wordId)}`, { method: 'DELETE' }),
  reviewQueue: () => apiRequest<SavedWord[]>('/vocabulary/review'),
  reviewWord: (wordId: string, correct: boolean) =>
    apiRequest<SavedWord>(`/vocabulary/saved/${id(wordId)}/review`, { method: 'POST', body: { correct } }),

  comprehension: {
    summary: () => apiRequest<ComprehensionSummary>('/comprehension/attempts'),
    recordAttempt: (body: CreateComprehensionAttemptRequest) =>
      apiRequest<ComprehensionAttempt>('/comprehension/attempts', { method: 'POST', body }),
  },

  books: {
    listProgress: () => apiRequest<BookProgress[]>('/books/progress'),
    saveProgress: (bookId: string, body: SaveBookProgressRequest) =>
      apiRequest<BookProgress>(`/books/progress/${id(bookId)}`, { method: 'PUT', body }),
  },

  fluency: {
    summary: () => apiRequest<FluencySummary>('/fluency/runs'),
    recordRun: (body: RecordFluencyRunRequest) =>
      apiRequest<FluencyRun>('/fluency/runs', { method: 'POST', body }),
  },

  habits: {
    summary: () => apiRequest<HabitSummary>('/habits'),
    updateConfig: (body: UpdateHabitGoalRequest) =>
      apiRequest<HabitGoalConfig>('/habits', { method: 'PUT', body }),
    recordEvent: (body: RecordHabitEventRequest) =>
      apiRequest<HabitEvent>('/habits/events', { method: 'POST', body }),
  },

  admin: {
    stats: () => apiRequest<AdminStats>('/admin/stats'),
    analyze: (content: string) => apiRequest<TextAnalysis>('/admin/analyze', { method: 'POST', body: { content } }),
    passages: (search?: string) => apiRequest<AdminPassageListItem[]>('/admin/passages', { query: { search } }),
    passage: (passageId: string) => apiRequest<AdminPassage>(`/admin/passages/${id(passageId)}`),
    createPassage: (body: AdminPassageInput) =>
      apiRequest<AdminPassage>('/admin/passages', { method: 'POST', body }),
    updatePassage: (passageId: string, body: AdminPassageInput) =>
      apiRequest<AdminPassage>(`/admin/passages/${id(passageId)}`, { method: 'PUT', body }),
    deletePassage: (passageId: string) =>
      apiRequest<void>(`/admin/passages/${id(passageId)}`, { method: 'DELETE' }),
    words: (search?: string) => apiRequest<DictionaryWord[]>('/admin/vocabulary', { query: { search } }),
    createWord: (body: DictionaryWordInput) =>
      apiRequest<DictionaryWord>('/admin/vocabulary', { method: 'POST', body }),
    updateWord: (word: string, body: DictionaryWordInput) =>
      apiRequest<DictionaryWord>(`/admin/vocabulary/${id(word)}`, { method: 'PUT', body }),
    deleteWord: (word: string) => apiRequest<void>(`/admin/vocabulary/${id(word)}`, { method: 'DELETE' }),
  },
};

/** Query keys in one place so invalidation stays consistent. */
export const queryKeys = {
  me: ['me'] as const,
  levels: ['levels'] as const,
  topics: ['topics'] as const,
  passages: (query: PassageQuery) => ['passages', query] as const,
  passage: (passageId: string) => ['passage', passageId] as const,
  questions: (passageId: string) => ['questions', passageId] as const,
  recommended: ['recommended'] as const,
  progress: ['progress'] as const,
  sessions: (page: number) => ['sessions', page] as const,
  savedWords: ['saved-words'] as const,
  reviewQueue: ['review-queue'] as const,
  comprehension: ['comprehension', 'summary'] as const,
  booksProgress: ['books', 'progress'] as const,
  fluency: ['fluency', 'summary'] as const,
  habits: ['habits', 'summary'] as const,
  admin: {
    stats: ['admin', 'stats'] as const,
    passages: (search: string) => ['admin', 'passages', search] as const,
    passage: (passageId: string) => ['admin', 'passage', passageId] as const,
    words: (search: string) => ['admin', 'words', search] as const,
  },
};
