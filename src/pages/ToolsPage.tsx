import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Search, X } from 'lucide-react';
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
  notice: string | null;
  onDismissNotice: () => void;
  onRetry: () => void;
  onRequestDelete: (tool: ToolEntry) => void;
}

export function ToolsPage({
  tools,
  isLoading,
  loadError,
  errorVariant,
  canBrowse,
  notice,
  onDismissNotice,
  onRetry,
  onRequestDelete,
}: ToolsPageProps) {
  const [activeView, setActiveView] = useState<'tools' | 'mcps' | 'repositories'>('tools');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTopicId, setActiveTopicId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const toolEntries = useMemo(
    () => tools.filter((tool) => tool.entry_type !== 'mcp'),
    [tools],
  );
  const mcpEntries = useMemo(
    () => tools.filter((tool) => tool.entry_type === 'mcp'),
    [tools],
  );
  const repositoryEntries = useMemo(
    () => toolEntries.filter((tool) => Boolean(tool.github_url?.trim())),
    [toolEntries],
  );
  const directoryEntries =
    activeView === 'mcps'
      ? mcpEntries
      : activeView === 'repositories'
        ? repositoryEntries
        : toolEntries;
  const availableTopics = useMemo(
    () => getAvailableTopics(directoryEntries.filter((tool) => tool.entry_type !== 'mcp')),
    [directoryEntries],
  );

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
      browseTools(directoryEntries, {
        query: searchQuery,
        topicId: activeTopicId,
        sort: sortBy,
      }),
    [directoryEntries, searchQuery, activeTopicId, sortBy],
  );

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveTopicId('all');
  };

  return (
    <section aria-labelledby="tools-heading" className="space-y-7">
      <div className="archive-enter-1 border-b border-divider pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
          {activeView === 'mcps'
            ? 'MCP Directory'
            : activeView === 'repositories'
              ? 'Repositories'
              : 'Tools Directory'}
        </p>
        <h1
          id="tools-heading"
          className="mt-2 font-sans text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl"
        >
          {activeView === 'mcps'
            ? 'MCP servers, all in one place.'
            : activeView === 'repositories'
              ? 'AI repositories, all in one place.'
              : 'Your AI tools, all in one place.'}
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
          {activeView === 'mcps'
            ? 'Browse MCP servers and see which apps they work with.'
            : activeView === 'repositories'
              ? 'Browse AI tools that have a saved repository URL.'
              : 'Search your collection by name or description, filter by topic, and open saved links.'}
        </p>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-success-border bg-success-tint px-4 py-3 text-sm text-success"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </span>
          <button
            type="button"
            onClick={onDismissNotice}
            aria-label="Dismiss message"
            className="rounded-sm p-1 opacity-75 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="archive-enter-2 space-y-4">
        <div className="inline-flex rounded-md border border-divider p-1" role="group" aria-label="Directory type">
          <button
            type="button"
            aria-pressed={activeView === 'tools'}
            onClick={() => {
              setActiveView('tools');
              setActiveTopicId('all');
            }}
            className={`rounded px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeView === 'tools'
                ? 'bg-accent-tint text-accent'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            AI Tools ({toolEntries.length})
          </button>
          <button
            type="button"
            aria-pressed={activeView === 'mcps'}
            onClick={() => {
              setActiveView('mcps');
              setActiveTopicId('all');
            }}
            className={`rounded px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeView === 'mcps'
                ? 'bg-accent-tint text-accent'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            MCPs ({mcpEntries.length})
          </button>
          <button
            type="button"
            aria-pressed={activeView === 'repositories'}
            onClick={() => {
              setActiveView('repositories');
              setActiveTopicId('all');
            }}
            className={`rounded px-3.5 py-1.5 text-sm font-medium transition-colors ${
              activeView === 'repositories'
                ? 'bg-accent-tint text-accent'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Repositories ({repositoryEntries.length})
          </button>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            />
            <input
              type="search"
              aria-label={`Search ${
                activeView === 'mcps'
                  ? 'MCPs'
                  : activeView === 'repositories'
                    ? 'repositories'
                    : 'tools'
              } by name or description`}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={`Search ${
                activeView === 'mcps'
                  ? 'MCPs'
                  : activeView === 'repositories'
                    ? 'repositories'
                    : 'tools'
              } by name or description`}
              disabled={!canBrowse}
              className="archive-input w-full rounded-md py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle focus:outline-none disabled:opacity-55 disabled:cursor-not-allowed"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-ink-subtle hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Sort tools"
              value={sortBy}
              disabled={!canBrowse}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="archive-chip rounded-md px-3.5 py-2 text-xs font-medium text-ink focus:outline-none disabled:opacity-50"
            >
              <option value="newest">Newest</option>
              <option value="alphabetical">A &ndash; Z</option>
            </select>

            {activeView !== 'mcps' && (
              <select
                aria-label="Filter by category"
                value={activeTopicId}
                disabled={!canBrowse || toolEntries.length === 0}
                onChange={(event) => setActiveTopicId(event.target.value)}
                className="archive-chip rounded-md px-3.5 py-2 text-xs font-medium text-ink focus:outline-none disabled:opacity-50"
              >
                <option value="all">All ({toolEntries.length})</option>
                {availableTopics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.label} ({topic.count})
                  </option>
                ))}
              </select>
            )}

            {!isLoading && !loadError && (
              <p className="pl-1 text-xs text-ink-subtle tabular-nums">
                Showing {visibleTools.length} of {directoryEntries.length}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="archive-enter-3">
        {isLoading ? (
          <LoadingGrid count={6} />
        ) : loadError ? (
          <ErrorState message={loadError} variant={errorVariant} onRetry={onRetry} />
        ) : visibleTools.length === 0 ? (
          <EmptyState
            searchQuery={searchQuery}
            entryType={
              activeView === 'tools' ? 'tool' : activeView === 'mcps' ? 'mcp' : 'repositories'
            }
            hasActiveFilter={activeTopicId !== 'all'}
            onClearFilters={handleClearFilters}
          />
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 md:grid-cols-2 ${
              visibleTools.length === 1
                ? 'max-w-2xl'
                : visibleTools.length === 2
                  ? 'lg:grid-cols-2'
                  : 'lg:grid-cols-3'
            }`}
          >
            {visibleTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} onDelete={onRequestDelete} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
