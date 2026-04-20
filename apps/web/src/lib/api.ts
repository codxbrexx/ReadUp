import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';

// Determine the base URL dynamically or fallback to localhost
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically inject JWT Token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Optionally handle global 401s to log user out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      // Optional: window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export function unwrapApiResponse<T>(payload: T | { data: T } | null | undefined): T | null {
  if (payload == null) return null;
  if (typeof payload === 'object' && 'data' in payload) {
    return payload.data;
  }
  return payload;
}
