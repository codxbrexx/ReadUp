import type {
  AdminPassage,
  AdminPassageInput,
  AdminPassageListItem,
  AdminStats,
  CompleteSessionRequest,
  DictionaryWord,
  DictionaryWordInput,
  Paginated,
  PassageDetail,
  PassageQuery,
  PassageSummary,
  PracticeSession,
  ProgressOverview,
  QuizQuestion,
  ReadingLevel,
  SavedWord,
  SavedWordList,
  SessionResult,
  StartSessionRequest,
  TextAnalysis,
  UpdateProfileRequest,
  UserProfile,
} from '@readup/types';
import { apiRequest } from './api-client';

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
  passage: (passageId: string) => apiRequest<PassageDetail>(`/passages/${id(passageId)}`),
  questions: (passageId: string) => apiRequest<QuizQuestion[]>(`/passages/${id(passageId)}/questions`),

  startSession: (body: StartSessionRequest) =>
    apiRequest<PracticeSession>('/practice/sessions', { method: 'POST', body }),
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
  admin: {
    stats: ['admin', 'stats'] as const,
    passages: (search: string) => ['admin', 'passages', search] as const,
    passage: (passageId: string) => ['admin', 'passage', passageId] as const,
    words: (search: string) => ['admin', 'words', search] as const,
  },
};
