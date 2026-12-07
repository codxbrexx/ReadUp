import type { ApiError as ApiErrorBody } from '@readup/types';
import { getClientAuth } from './firebase';

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === 'production' ? 'https://readup-api-yi28.onrender.com/api' : 'http://localhost:3001/api')).replace(
  /\/$/,
  ''
);

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}

type Query = Record<string, string | number | undefined>;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Query;
  signal?: AbortSignal;
}

function buildUrl(path: string, query?: Query): string {
  const base = typeof window !== 'undefined' ? window.location.origin : 'http://localhost';
  const url = new URL(`${API_URL}${path}`, base);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function send(
  path: string,
  options: RequestOptions,
  token: string | null
): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  try {
    return await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error;
    throw new ApiError(0, 'Cannot reach the ReadUp server. Check your connection and try again.');
  }
}

async function parseResponsePayload(response: Response): Promise<unknown> {
  const contentType = response.headers?.get?.('content-type') ?? '';
  if (contentType && !contentType.toLowerCase().includes('json')) {
    throw new ApiError(
      response.status,
      'Unexpected response from the ReadUp server. Check that the API is deployed and reachable.'
    );
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new ApiError(
      response.status,
      'Invalid JSON response from the ReadUp server. Please try again.'
    );
  }

  if (payload === null || payload === undefined) {
    throw new ApiError(response.status, 'Empty response from the ReadUp server. Please try again.');
  }

  return payload;
}

/**
 * Typed fetch wrapper. Sends the Firebase ID token when a user is signed in, and retries
 * once with a force-refreshed token if the API reports it as expired.
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const auth = typeof window === 'undefined' ? null : getClientAuth();
  const user = auth?.currentUser;
  const token = user ? await user.getIdToken() : null;
  let response = await send(path, options, token);

  if (response.status === 401 && user && auth?.currentUser?.uid === user.uid) {
    const refreshedToken = await user.getIdToken(true);
    response = await send(path, options, refreshedToken);
  }

  if (response.status === 204) return undefined as T;

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    const body = payload as Partial<ApiErrorBody> | null;
    const message = Array.isArray(body?.message) ? body.message.join(' ') : body?.message;
    throw new ApiError(response.status, message || `Request failed (${response.status}).`);
  }

  return (await parseResponsePayload(response)) as T;
}
