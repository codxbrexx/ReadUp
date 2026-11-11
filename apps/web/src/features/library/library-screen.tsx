'use client';

import { type LevelSlug, READING_LEVELS } from '@readup/reading-engine';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { BookOpen, Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/data';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/feedback';
import { Input, Select } from '@/components/ui/field';
import { SegmentedControl } from '@/components/ui/segmented';
import { useProfile } from '@/features/auth/use-profile';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { api, queryKeys } from '@/lib/api';
import { PassageCard } from './passage-card';

const PAGE_SIZE = 9;
type LevelFilter = LevelSlug | 'all';

const LEVEL_OPTIONS = [
  { value: 'all' as const, label: 'All levels' },
  ...READING_LEVELS.map((level) => ({ value: level.slug, label: level.name, description: level.description })),
];

export function LibraryScreen() {
  const { data: profile } = useProfile();
  // Learners start at their own level until they pick another filter.
  const [levelChoice, setLevelChoice] = useState<LevelFilter | null>(null);
  const level: LevelFilter = levelChoice ?? profile?.levelSlug ?? 'all';
  const [topic, setTopic] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim());

  const query = {
    level: level === 'all' ? undefined : level,
    topic: topic || undefined,
    search: debouncedSearch || undefined,
    page,
    pageSize: PAGE_SIZE,
  };
  const passages = useQuery({
    queryKey: queryKeys.passages(query),
    queryFn: () => api.passages(query),
    placeholderData: keepPreviousData,
  });
  const topics = useQuery({ queryKey: queryKeys.topics, queryFn: api.topics, staleTime: 5 * 60_000 });

  const totalPages =
    passages.data && typeof passages.data.total === 'number'
      ? Math.max(1, Math.ceil(passages.data.total / PAGE_SIZE))
      : 1;
  const filtered = level !== 'all' || topic !== '' || debouncedSearch !== '';

  return (
    <>
      <PageHeader
        eyebrow="Library"
        title="Choose what to read"
        description="Every passage is graded by level and ends with a short comprehension quiz. Underlined words have definitions you can save."
      />

      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <SegmentedControl
          label="Filter by level"
          options={LEVEL_OPTIONS}
          value={level}
          onChange={(value) => {
            setLevelChoice(value);
            setPage(1);
          }}
        />
        <div className="flex flex-col gap-4 sm:flex-row">
          <label className="relative block sm:w-64">
            <span className="sr-only">Search passages</span>
            <Search className="pointer-events-none absolute left-0 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
            <Input
              type="search"
              placeholder="Search title or topic"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="pl-6"
            />
          </label>
          <label className="block sm:w-48">
            <span className="sr-only">Filter by topic</span>
            <Select
              value={topic}
              onChange={(event) => {
                setTopic(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All topics</option>
              {Array.isArray(topics.data) &&
                topics.data.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
            </Select>
          </label>
        </div>
      </div>

      {passages.isPending ? (
        <div className="grid gap-px sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-60" />
          ))}
        </div>
      ) : passages.isError ? (
        <ErrorState error={passages.error} onRetry={() => void passages.refetch()} />
      ) : !passages.data || !Array.isArray(passages.data.items) ? (
        <ErrorState
          error={new Error('Unable to load passages right now. Please try again.')}
          onRetry={() => void passages.refetch()}
        />
      ) : passages.data.items.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="size-7" />}
          title="No passages match"
          action={
            filtered ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setLevelChoice('all');
                  setTopic('');
                  setSearch('');
                  setPage(1);
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        >
          {filtered ? 'Try another level, topic or search term.' : 'The library is empty. An administrator can add passages.'}
        </EmptyState>
      ) : (
        <>
          <ul className="grid gap-px sm:grid-cols-2 lg:grid-cols-3" aria-busy={passages.isFetching}>
            {passages.data.items.map((passage) => (
              <li key={passage.id}>
                <PassageCard passage={passage} />
              </li>
            ))}
          </ul>
          {totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-8 flex items-center justify-between">
              <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <span className="label">
                Page {page} of {totalPages}
              </span>
              <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
