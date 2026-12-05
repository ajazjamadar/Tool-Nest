import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { ToolEntry } from '../types/tool';
import {
  browseTools,
  getAvailableTopics,
  type SortOption,
} from '../lib/validation';
import { ToolCard } from '../components/ToolCard';
import { EmptyState, ErrorState, LoadingGrid } from '../components/DirectoryStates';

interface ToolsPageProps {
  tools: ToolEntry[];
  isLoading: boolean;
  loadError: string | null;
  errorVariant: 'config' | 'schema' | 'network';
  canBrowse: boolean;
  onRetry: () => void;
  onRequestDelete: (tool: ToolEntry) => void;
}

export function ToolsPage({
  tools,
  isLoading,
  loadError,
  errorVariant,
  canBrowse,
  onRetry,
  onRequestDelete,
}: ToolsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTopicId, setActiveTopicId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const availableTopics = useMemo(() => getAvailableTopics(tools), [tools]);

  useEffect(() => {
    if (
      activeTopicId !== 'all' &&
      !availableTopics.some((topic) => topic.id === activeTopicId)
    ) {
      setActiveTopicId('all');
    }
  }, [activeTopicId, availableTopics]);

  const visibleTools = useMemo(
    () =>
      browseTools(tools, {
        query: searchQuery,
        topicId: activeTopicId,
        sort: sortBy,
      }),
    [tools, searchQuery, activeTopicId, sortBy],
  );

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveTopicId('all');
  };

  return (
    <section
      aria-labelledby="tools-heading"
      className="editorial-container relative overflow-hidden rounded-2xl p-6 sm:rounded-[28px] sm:p-10"
    >
      <div
        aria-hidden="true"
        className="editorial-glow pointer-events-none absolute right-0 top-0 h-64 w-64 translate-x-1/4 -translate-y-1/4 rounded-full blur-3xl"
      />

      <div className="relative">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-tint px-3.5 py-1 text-[11px] font-medium uppercase tracking-widest text-accent tabular-nums">
            {!isLoading && !loadError
              ? `Tools Directory · ${tools.length} ${tools.length === 1 ? 'tool' : 'tools'}`
              : 'Tools Directory'}
          </p>
          <h1
            id="tools-heading"
            className="mt-4 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] leading-[1.12]"
          >
            A quiet index of useful AI tools.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Browse AI products by topic or keyword, see what each tool is built for, and keep your
            personal collection organized in one place.
          </p>
        </div>

        <div className="mt-9 mb-8 space-y-4 border-b border-divider pb-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-lg">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              />
              <input
                type="search"
                aria-label="Search tools by name or description"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search by name or description..."
                disabled={!canBrowse}
                className="editorial-input w-full rounded-full py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-subtle transition-colors hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              {!isLoading && !loadError && (
                <p className="font-mono text-xs text-ink-subtle tabular-nums">
                  Showing {visibleTools.length} of {tools.length}
                </p>
              )}
              <label className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted">
                <span>Sort</span>
                <select
                  aria-label="Sort tools"
                  value={sortBy}
                  disabled={!canBrowse}
                  onChange={(event) => setSortBy(event.target.value as SortOption)}
                  className="editorial-chip rounded-full px-3.5 py-1.5 text-xs font-medium text-ink transition-colors focus:outline-none disabled:opacity-50"
                >
                  <option value="newest">Newest</option>
                  <option value="alphabetical">A &ndash; Z</option>
                </select>
              </label>
            </div>
          </div>

          {!isLoading && !loadError && tools.length > 0 && (
            <div
              role="group"
              aria-label="Browse by category"
              className="flex items-center gap-2 overflow-x-auto pb-1"
            >
              <button
                type="button"
                onClick={() => setActiveTopicId('all')}
                aria-pressed={activeTopicId === 'all'}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-colors tabular-nums ${
                  activeTopicId === 'all'
                    ? 'bg-accent-solid text-accent-ink shadow-sm'
                    : 'editorial-chip text-ink-muted hover:text-ink'
                }`}
              >
                All ({tools.length})
              </button>
              {availableTopics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveTopicId(topic.id)}
                  aria-pressed={activeTopicId === topic.id}
                  className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium tracking-wide transition-colors tabular-nums ${
                    activeTopicId === topic.id
                      ? 'bg-accent-solid text-accent-ink shadow-sm'
                      : 'editorial-chip text-ink-muted hover:text-ink'
                  }`}
                >
                  {topic.label} ({topic.count})
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading ? (
          <LoadingGrid />
        ) : loadError ? (
          <ErrorState message={loadError} variant={errorVariant} onRetry={onRetry} />
        ) : visibleTools.length === 0 ? (
          <EmptyState
            searchQuery={searchQuery}
            hasActiveFilter={activeTopicId !== 'all'}
            onClearFilters={handleClearFilters}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onDelete={onRequestDelete} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
