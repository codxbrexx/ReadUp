'use client';

import { useQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { LevelBadge, PageHeader, Panel, StatTile } from '@/components/ui/data';
import { ErrorState, Skeleton } from '@/components/ui/feedback';
import { Input } from '@/components/ui/field';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { api, queryKeys } from '@/lib/api';
import { formatDate } from '@/lib/format';
import { cn } from '@/lib/utils';

export function AdminDashboard() {
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search.trim());
  const stats = useQuery({ queryKey: queryKeys.admin.stats, queryFn: api.admin.stats });
  const passages = useQuery({
    queryKey: queryKeys.admin.passages(debounced),
    queryFn: () => api.admin.passages(debounced || undefined),
  });

  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Content"
        description="Write and publish passages. Difficulty is measured automatically; a passage needs at least three questions before it can be published."
        actions={
          <>
            <ButtonLink href="/admin/vocabulary" variant="secondary">
              Dictionary
            </ButtonLink>
            <ButtonLink href="/admin/passages/new">
              <Plus className="size-4" aria-hidden />
              New passage
            </ButtonLink>
          </>
        }
      />

      {stats.data ? (
        <div className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-5">
          <StatTile label="Learners" value={stats.data.users} />
          <StatTile label="Published" value={stats.data.publishedPassages} />
          <StatTile label="Drafts" value={stats.data.draftPassages} />
          <StatTile label="Sessions" value={stats.data.completedSessions} hint="Completed" />
          <StatTile label="Dictionary" value={stats.data.dictionaryWords} hint="Words" />
        </div>
      ) : (
        <Skeleton className="mb-4 h-32" />
      )}

      <Panel>
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-sans text-xl font-semibold tracking-tight text-ink">Passages</h2>
          <label className="relative block sm:w-72">
            <span className="sr-only">Search passages</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle" aria-hidden />
            <Input type="search" placeholder="Search title or topic" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </label>
        </div>
        {passages.isError ? (
          <ErrorState error={passages.error} onRetry={() => void passages.refetch()} />
        ) : passages.isPending ? (
          <Skeleton className="h-64" />
        ) : !Array.isArray(passages.data) ? (
          <ErrorState
            error={new Error('Unable to load passages right now. Please try again.')}
            onRetry={() => void passages.refetch()}
          />
        ) : passages.data.length === 0 ? (
          <p className="text-sm text-ink-muted">No passages found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr>
                  {['Title', 'Level', 'Status', 'Questions', 'Words', 'Updated'].map((column) => (
                    <th key={column} scope="col" className="label pb-3 pr-4 text-[0.65rem]">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {passages.data.map((passage) => (
                  <tr key={passage.id} className="odd:bg-surface-mid hover:bg-surface-high">
                    <td className="py-3 pr-4">
                      <Link href={`/admin/passages/${passage.id}`} className="text-ink hover:text-primary hover:underline">
                        {passage.title}
                      </Link>
                      <span className="block text-xs text-ink-subtle">{passage.topic}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <LevelBadge level={passage.levelSlug} cefr={passage.cefr} />
                    </td>
                    <td className="py-3 pr-4">
                      <span className={cn('label text-[0.65rem]', passage.published ? 'text-success' : 'text-ink-subtle')}>
                        {passage.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 tabular-nums text-ink">{passage.questionCount}</td>
                    <td className="py-3 pr-4 tabular-nums text-ink">{passage.wordCount}</td>
                    <td className="py-3 pr-4 text-ink-muted">{formatDate(passage.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
