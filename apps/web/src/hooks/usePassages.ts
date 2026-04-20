'use client';

import { useEffect, useState } from 'react';
import { api, unwrapApiResponse } from '@/lib/api';
import type { Passage } from '@/lib/types';

interface UsePassagesResult {
  passages: Passage[];
  isLoading: boolean;
  error: string | null;
}

interface UsePassagesOptions {
  levelId?: string;
  enabled?: boolean;
}

export function usePassages(options: UsePassagesOptions = {}): UsePassagesResult {
  const { levelId, enabled = true } = options;
  const [passages, setPassages] = useState<Passage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;

    async function fetchPassages() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await api.get('/passages', {
          params: levelId ? { levelId } : undefined,
        });
        const data = unwrapApiResponse<Passage[]>(response.data);

        if (isMounted) {
          setPassages(Array.isArray(data) ? data : []);
        }
      } catch {
        if (isMounted) {
          setError('Failed to load passages.');
          setPassages([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchPassages();

    return () => {
      isMounted = false;
    };
  }, [enabled, levelId]);

  return {
    passages: enabled ? passages : [],
    isLoading: enabled ? isLoading : false,
    error: enabled ? error : null,
  };
}
