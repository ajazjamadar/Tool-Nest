import { AlertCircle, BookOpen, Database, Plus, RefreshCw, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LoadingGridProps {
  count?: number;
}

export function LoadingGrid({ count = 6 }: LoadingGridProps) {
  return (
    <div
      aria-label="Loading tools"
      className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="archive-card flex flex-col justify-between rounded-xl animate-pulse"
        >
          <div className="p-5">
            <div className="flex items-start gap-3.5">
              <div className="h-11 w-11 shrink-0 rounded-lg bg-surface-2" />
              <div className="flex-1 space-y-2 pt-0.5">
                <div className="h-5 w-2/3 rounded bg-surface-2" />
                <div className="h-3 w-1/3 rounded bg-surface-2" />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-3.5 w-full rounded bg-surface-2" />
              <div className="h-3.5 w-5/6 rounded bg-surface-2" />
              <div className="h-3.5 w-2/3 rounded bg-surface-2" />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-divider bg-surface-2/40 px-4 py-2.5 rounded-b-xl">
            <div className="h-6 w-14 rounded-md bg-surface-2" />
            <div className="h-6 w-16 rounded-md bg-surface-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  variant?: 'config' | 'schema' | 'network';
  onRetry?: () => void;
}

export function ErrorState({ message, variant = 'network', onRetry }: ErrorStateProps) {
  const isSetupGuide = variant === 'config' || variant === 'schema';
  const heading =
    variant === 'config'
      ? 'Connect Supabase to get started'
      : variant === 'schema'
        ? 'Initialize your Supabase database'
        : 'Unable to load tools';

  return (
    <div
      role="alert"
      className="archive-panel mx-auto max-w-xl rounded-xl p-8 text-center"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-danger-rule bg-danger-tint text-danger">
        {isSetupGuide ? <Database className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
      </div>
      <h2 className="mt-4 font-sans text-2xl text-ink">{heading}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{message}</p>

      {variant === 'config' && (
        <ol className="archive-chip mt-5 space-y-2 rounded-lg p-4 text-left text-xs leading-relaxed text-ink-muted">
          <li className="font-semibold text-ink uppercase tracking-[0.18em] text-[11px]">
            Setup checklist
          </li>
          <li>
            1. Copy <code className="rounded bg-surface px-1.5 py-0.5 text-ink">.env.example</code>{' '}
            to <code className="rounded bg-surface px-1.5 py-0.5 text-ink">.env</code>.
          </li>
          <li>
            2. Add your{' '}
            <code className="rounded bg-surface px-1.5 py-0.5 text-ink">VITE_SUPABASE_URL</code>{' '}
            and{' '}
            <code className="rounded bg-surface px-1.5 py-0.5 text-ink">
              VITE_SUPABASE_ANON_KEY
            </code>
            .
          </li>
          <li>
            3. Run{' '}
            <code className="rounded bg-surface px-1.5 py-0.5 text-ink">supabase/schema.sql</code>{' '}
            in the Supabase SQL Editor and restart the dev server.
          </li>
        </ol>
      )}

      {variant === 'schema' && (
        <ol className="archive-chip mt-5 space-y-2 rounded-lg p-4 text-left text-xs leading-relaxed text-ink-muted">
          <li className="font-semibold text-ink uppercase tracking-[0.18em] text-[11px]">
            Database setup
          </li>
          <li>1. Open your Supabase project dashboard and go to the SQL Editor.</li>
          <li>
            2. Paste the contents of{' '}
            <code className="rounded bg-surface px-1.5 py-0.5 text-ink">supabase/schema.sql</code>{' '}
            and click Run.
          </li>
          <li>3. Click Retry connection below once the SQL completes.</li>
        </ol>
      )}

      {variant !== 'config' && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="archive-chip mt-5 inline-flex items-center gap-2 rounded-md px-5 py-2 text-sm font-medium text-ink"
        >
          <RefreshCw className="h-4 w-4" />
          {variant === 'schema' ? 'Retry connection' : 'Try again'}
        </button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  entryType?: 'tool' | 'mcp' | 'repositories';
  hasActiveFilter?: boolean;
  onClearFilters: () => void;
}

export function EmptyState({
  searchQuery,
  entryType = 'tool',
  hasActiveFilter = false,
  onClearFilters,
}: EmptyStateProps) {
  const hasSearch = searchQuery.trim().length > 0;
  const isFiltered = hasSearch || hasActiveFilter;
  const entryLabel =
    entryType === 'mcp' ? 'MCP' : entryType === 'repositories' ? 'tool with a repository' : 'tool';
  const entryPlural =
    entryType === 'mcp' ? 'MCPs' : entryType === 'repositories' ? 'repositories' : 'AI tools';

  return (
    <div className="archive-panel mx-auto max-w-md rounded-xl p-10 text-center">
      <div className="archive-logo mx-auto flex h-11 w-11 items-center justify-center rounded-lg text-accent">
        {isFiltered ? <SearchX className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />}
      </div>
      <h2 className="mt-4 font-sans text-2xl text-ink">
        {isFiltered
          ? `No matching ${entryPlural}`
          : entryType === 'mcp'
            ? 'Your ToolNest MCP list is empty'
            : entryType === 'repositories'
              ? 'No repositories saved yet'
            : 'Your ToolNest catalog is empty'}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {hasSearch
          ? `No entries matched "${searchQuery.trim()}". Try another search or clear the filters.`
          : hasActiveFilter
            ? 'No entries matched the selected category filter.'
            : entryType === 'mcp'
              ? 'Add your first MCP server with a short description and supported apps.'
              : entryType === 'repositories'
                ? 'Add a repository URL to an AI tool to see it here.'
                : 'Add your first AI tool to keep its details and links handy.'}
      </p>

      <div className="mt-6">
        {isFiltered ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="archive-chip rounded-md px-5 py-2 text-sm font-medium text-ink"
          >
            Clear search
          </button>
        ) : (
          <Link
            to="/add"
            className="inline-flex items-center gap-2 rounded-md bg-accent-fill px-5 py-2.5 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-fill-hover"
          >
            <Plus className="h-4 w-4" />
            {entryType === 'repositories' ? 'Add a tool with a repository' : `Add your first ${entryLabel}`}
          </Link>
        )}
      </div>
    </div>
  );
}
