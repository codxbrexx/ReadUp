'use client';

import { type LevelSlug, READING_LEVELS } from '@readup/reading-engine';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  BookMarked,
  BookOpen,
  CheckCircle2,
  FilterX,
  Library,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/data';
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/feedback';
import { Input, Select } from '@/components/ui/field';
import { SegmentedControl } from '@/components/ui/segmented';
import { useIdentity } from '@/features/auth/auth-store';
import { useProfile } from '@/features/auth/use-profile';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { api, queryKeys } from '@/lib/api';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useBookmarksStore } from './bookmarks-store';
import { PassageCard } from './passage-card';

const PAGE_SIZE = 12;
type LevelFilter = LevelSlug | 'all';
type DurationFilter = 'all' | 'quick' | 'standard' | 'indepth';
type SortOption = 'default' | 'shortest' | 'longest' | 'words-asc' | 'words-desc' | 'alpha';

const LEVEL_OPTIONS = [
  { value: 'all' as const, label: 'All levels' },
  ...READING_LEVELS.map((level) => ({ value: level.slug, label: level.name, description: level.description })),
];

export function LibraryScreen() {
  const identityReady = useIdentity((s) => s.status === 'ready');
  const { data: profile } = useProfile();
  // Learners start at their own level until they pick another filter.
  const [levelChoice, setLevelChoice] = useState<LevelFilter | null>(null);
  const level: LevelFilter = levelChoice ?? profile?.levelSlug ?? 'all';
  const [topic, setTopic] = useState('');
  const [search, setSearch] = useState('');
  const [duration, setDuration] = useState<DurationFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim());

  const bookmarkedIds = useBookmarksStore((state) => state.bookmarkedIds);

  const effectiveLevel: LevelFilter = activeTab === 'saved' && levelChoice === null ? 'all' : level;
  const noBookmarks = activeTab === 'saved' && bookmarkedIds.length === 0;

  const query = {
    level: effectiveLevel === 'all' ? undefined : effectiveLevel,
    topic: topic || undefined,
    search: debouncedSearch || undefined,
    duration: duration === 'all' ? undefined : duration,
    sort: sortBy === 'default' ? undefined : sortBy,
    ids: activeTab === 'saved' && bookmarkedIds.length > 0 ? bookmarkedIds.join(',') : undefined,
    page,
    pageSize: PAGE_SIZE,
  };

  const passages = useQuery({
    queryKey: queryKeys.passages(query),
    queryFn: async () => {
      if (!query.ids || query.ids.length <= 2000) return api.passages(query);
      // For large device shelves the comma-separated IDs exceed the request limit.
      // Page the sorted catalog, preserving its global order, before slicing the shelf.
      const savedIds = new Set(bookmarkedIds);
      const items = [];
      for (let catalogPage = 1; ; catalogPage++) {
        const result = await api.passages({ ...query, ids: undefined, page: catalogPage, pageSize: 50 });
        items.push(...result.items.filter((item) => savedIds.has(item.id)));
        if (!result.items.length || catalogPage * 50 >= result.total) break;
      }
      const offset = (page - 1) * PAGE_SIZE;
      return { items: items.slice(offset, offset + PAGE_SIZE), total: items.length, page, pageSize: PAGE_SIZE };
    },
    enabled: !noBookmarks,
    placeholderData: keepPreviousData,
  });

  const topics = useQuery({ queryKey: queryKeys.topics, queryFn: api.topics, staleTime: 5 * 60_000 });

  // Query user session history to mark completed passages
  const sessions = useQuery({
    queryKey: ['sessions', 'history', 'all'],
    queryFn: () => api.sessions(1, 50),
    enabled: identityReady && Boolean(profile?.onboarded),
    staleTime: 60_000,
  });

  const completedPassageIds = useMemo(() => {
    const ids = new Set<string>();
    if (sessions.data?.items) {
      for (const s of sessions.data.items) {
        if (s.status === 'COMPLETED') ids.add(s.passageId);
      }
    }
    return ids;
  }, [sessions.data]);

  // Client-side mirror filter/sort over validated array items (server applies filters/sort pre-pagination too).
  const displayedItems = useMemo(() => {
    if (noBookmarks) return [];
    if (!passages.data || !Array.isArray(passages.data.items)) return [];
    let items = [...passages.data.items];

    if (activeTab === 'saved') {
      items = items.filter((p) => bookmarkedIds.includes(p.id));
    }
    if (duration === 'quick') {
      items = items.filter((p) => p.estimatedMinutes <= 2);
    } else if (duration === 'standard') {
      items = items.filter((p) => p.estimatedMinutes >= 3 && p.estimatedMinutes <= 4);
    } else if (duration === 'indepth') {
      items = items.filter((p) => p.estimatedMinutes >= 5);
    }

    if (sortBy === 'shortest') {
      items.sort((a, b) => a.estimatedMinutes - b.estimatedMinutes);
    } else if (sortBy === 'longest') {
      items.sort((a, b) => b.estimatedMinutes - a.estimatedMinutes);
    } else if (sortBy === 'words-asc') {
      items.sort((a, b) => a.wordCount - b.wordCount);
    } else if (sortBy === 'words-desc') {
      items.sort((a, b) => b.wordCount - a.wordCount);
    } else if (sortBy === 'alpha') {
      items.sort((a, b) => a.title.localeCompare(b.title));
    }

    return items;
  }, [passages.data, noBookmarks, activeTab, bookmarkedIds, duration, sortBy]);

  const totalWords = useMemo(
    () => displayedItems.reduce((acc, p) => acc + p.wordCount, 0),
    [displayedItems],
  );

  const totalCompletedInView = useMemo(
    () => displayedItems.filter((p) => completedPassageIds.has(p.id)).length,
    [displayedItems, completedPassageIds],
  );

  const totalPages =
    passages.data && typeof passages.data.total === 'number'
      ? Math.max(1, Math.ceil(passages.data.total / PAGE_SIZE))
      : 1;

  const isFiltered =
    effectiveLevel !== 'all' ||
    topic !== '' ||
    debouncedSearch !== '' ||
    duration !== 'all' ||
    sortBy !== 'default' ||
    activeTab !== 'all';

  const clearAllFilters = () => {
    setLevelChoice('all');
    setTopic('');
    setSearch('');
    setDuration('all');
    setSortBy('default');
    setActiveTab('all');
    setPage(1);
  };

  return (
    <>
      <PageHeader
        eyebrow="Library"
        title="Choose what to read"
        description="Choose a title for timed practice and a quiz, or choose Read untimed to read at your own pace."
        actions={
          <ButtonLink href="/explore" variant="secondary" size="sm">
            Explore levels &amp; sampler
          </ButtonLink>
        }
      />

      {/* View Tabs: All Passages vs Bookmarked */}
      <div className="mb-6 flex border-b border-outline/80">
        <button
          type="button"
          onClick={() => {
            setActiveTab('all');
            setPage(1);
          }}
          className={cn(
            'flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-medium transition-colors',
            activeTab === 'all'
              ? 'border-primary text-primary'
              : 'border-transparent text-ink-muted hover:border-surface-high hover:text-ink',
          )}
        >
          <Library className="size-4" aria-hidden />
          All Passages
          {passages.data?.total !== undefined && (
            <span className="rounded-full bg-surface-high px-2 py-0.5 text-xs text-ink-muted">
              {passages.data.total}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('saved');
            setPage(1);
          }}
          className={cn(
            'flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-medium transition-colors',
            activeTab === 'saved'
              ? 'border-primary text-primary'
              : 'border-transparent text-ink-muted hover:border-surface-high hover:text-ink',
          )}
        >
          <BookMarked className="size-4" aria-hidden />
          Saved & Bookmarks
          {bookmarkedIds.length > 0 && (
            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary font-semibold">
              {bookmarkedIds.length}
            </span>
          )}
        </button>
      </div>

      <div className="mb-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <SegmentedControl
          label="Filter by level"
          options={LEVEL_OPTIONS}
          value={effectiveLevel}
          onChange={(value) => {
            setLevelChoice(value);
            setPage(1);
          }}
        />
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative block sm:w-56">
            <span className="sr-only">Search passages</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
            <Input
              type="search"
              placeholder="Search title or topic"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </label>

          <label className="block w-36 sm:w-40">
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

          <label className="block w-36 sm:w-40">
            <span className="sr-only">Filter by duration</span>
            <Select
              value={duration}
              onChange={(event) => {
                setDuration(event.target.value as DurationFilter);
                setPage(1);
              }}
            >
              <option value="all">All lengths</option>
              <option value="quick">Quick (≤ 2 min)</option>
              <option value="standard">Standard (3–4 min)</option>
              <option value="indepth">In-depth (5+ min)</option>
            </Select>
          </label>

          <label className="block w-40 sm:w-44">
            <span className="sr-only">Sort passages</span>
            <Select
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as SortOption);
                setPage(1);
              }}
            >
              <option value="default">Sort: Recommended</option>
              <option value="shortest">Shortest read first</option>
              <option value="longest">Longest read first</option>
              <option value="words-asc">Word count (low-high)</option>
              <option value="words-desc">Word count (high-low)</option>
              <option value="alpha">Title (A–Z)</option>
            </Select>
          </label>
        </div>
      </div>

      {/* Library Summary Stats Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-outline/75 bg-surface-low px-4 py-3 text-xs text-ink-muted shadow-2xs">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Showing <strong className="text-ink">{displayedItems.length}</strong> {displayedItems.length === 1 ? 'passage' : 'passages'}
          </span>
          <span className="text-surface-high">•</span>
          <span className="flex items-center gap-1">
            <CheckCircle2 className="size-3.5 text-primary" aria-hidden />
            <strong className="text-ink">{totalCompletedInView}</strong> completed
          </span>
          <span className="text-surface-high">•</span>
          <span>
            <strong className="text-ink">{formatNumber(totalWords)}</strong> total words
          </span>
        </div>

        {isFiltered && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters} className="h-7 text-xs text-ink-subtle hover:text-ink">
            <FilterX className="size-3.5" aria-hidden />
            Clear all filters
          </Button>
        )}
      </div>

      {!noBookmarks && passages.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-60" />
          ))}
        </div>
      ) : !noBookmarks && passages.isError ? (
        <ErrorState error={passages.error} onRetry={() => void passages.refetch()} />
      ) : !noBookmarks && (!passages.data || !Array.isArray(passages.data.items)) ? (
        <ErrorState
          error={new Error('Unable to load passages right now. Please try again.')}
          onRetry={() => void passages.refetch()}
        />
      ) : displayedItems.length === 0 ? (
        <>
          <EmptyState
            icon={activeTab === 'saved' ? <BookMarked className="size-7" /> : <BookOpen className="size-7" />}
            title={activeTab === 'saved' ? 'No bookmarked passages yet' : 'No passages match'}
            action={
              isFiltered ? (
                <Button variant="secondary" size="sm" onClick={clearAllFilters}>
                  Clear filters
                </Button>
              ) : undefined
            }
          >
            {activeTab === 'saved'
              ? 'Tap the bookmark icon on any passage card to save it for quick practice later.'
              : isFiltered
                ? 'Try adjusting your level, duration, topic or search term.'
                : 'The library is empty. An administrator can add passages.'}
          </EmptyState>
          {(totalPages > 1 || page > 1) && (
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
      ) : (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy={passages.isFetching}>
            {displayedItems.map((passage) => (
              <li key={passage.id}>
                <PassageCard
                  passage={passage}
                  isCompleted={completedPassageIds.has(passage.id)}
                />
              </li>
            ))}
          </ul>
          {(totalPages > 1 || page > 1) && (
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
