import { AlertCircle, BookOpen, Database, Plus, RefreshCw, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';

export function LoadingGrid() {
  return (
    <div
      aria-label="Loading tools"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="glass-card flex flex-col justify-between rounded-2xl animate-pulse"
        >
          <div className="p-5">
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-xl bg-divider" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 w-2/3 rounded bg-divider" />
                <div className="h-3 w-1/3 rounded bg-divider" />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-3 w-full rounded bg-divider" />
              <div className="h-3 w-5/6 rounded bg-divider" />
              <div className="h-3 w-2/3 rounded bg-divider" />
            </div>
          </div>
          <div className="glass-subbar flex justify-end gap-2 px-4 py-2.5 rounded-b-2xl">
            <div className="h-5 w-12 rounded-lg bg-divider" />
            <div className="h-5 w-14 rounded-lg bg-divider" />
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
      className="glass-panel mx-auto max-w-xl rounded-2xl p-8 text-center"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-danger-rule bg-danger-tint text-danger">
        {isSetupGuide ? <Database className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
      </div>
      <h2 className="mt-4 font-serif text-xl font-medium text-ink">{heading}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{message}</p>

      {variant === 'config' && (
        <ol className="glass-chip mt-5 space-y-2 rounded-xl p-4 text-left text-xs leading-relaxed text-ink-muted">
          <li className="font-semibold text-ink uppercase tracking-wider text-[11px]">
            Setup checklist
          </li>
          <li>
            1. Copy <code className="rounded bg-divider px-1.5 py-0.5 text-ink">.env.example</code>{' '}
            to <code className="rounded bg-divider px-1.5 py-0.5 text-ink">.env</code>.
          </li>
          <li>
            2. Add your{' '}
            <code className="rounded bg-divider px-1.5 py-0.5 text-ink">VITE_SUPABASE_URL</code>{' '}
            and{' '}
            <code className="rounded bg-divider px-1.5 py-0.5 text-ink">
              VITE_SUPABASE_ANON_KEY
            </code>
            .
          </li>
          <li>
            3. Run{' '}
            <code className="rounded bg-divider px-1.5 py-0.5 text-ink">supabase/schema.sql</code>{' '}
            in the Supabase SQL Editor and restart the dev server.
          </li>
        </ol>
      )}

      {variant === 'schema' && (
        <ol className="glass-chip mt-5 space-y-2 rounded-xl p-4 text-left text-xs leading-relaxed text-ink-muted">
          <li className="font-semibold text-ink uppercase tracking-wider text-[11px]">
            Database setup
          </li>
          <li>1. Open your Supabase project dashboard and go to the SQL Editor.</li>
          <li>
            2. Paste the contents of{' '}
            <code className="rounded bg-divider px-1.5 py-0.5 text-ink">supabase/schema.sql</code>{' '}
            and click Run.
          </li>
          <li>3. Click Retry connection below once the SQL completes.</li>
        </ol>
      )}

      {variant !== 'config' && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="glass-chip mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium text-ink transition-colors focus-visible:outline-2 focus-visible:outline-accent"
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
  hasActiveFilter?: boolean;
  onClearFilters: () => void;
}

export function EmptyState({
  searchQuery,
  hasActiveFilter = false,
  onClearFilters,
}: EmptyStateProps) {
  const hasSearch = searchQuery.trim().length > 0;
  const isFiltered = hasSearch || hasActiveFilter;

  return (
    <div className="glass-panel mx-auto max-w-md rounded-2xl p-10 text-center">
      <div className="glass-logo mx-auto flex h-11 w-11 items-center justify-center rounded-xl text-ink-muted">
        {isFiltered ? <SearchX className="h-5 w-5" /> : <BookOpen className="h-5 w-5" />}
      </div>
      <h2 className="mt-4 font-serif text-xl font-medium text-ink">
        {isFiltered ? 'No matching AI tools' : 'Your ToolNest catalog is empty'}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {hasSearch
          ? `No entries matched "${searchQuery.trim()}". Try a different keyword or reset filters.`
          : hasActiveFilter
            ? 'No entries matched the selected category filter.'
            : 'Begin cataloging useful AI tools with their logo, description, and website link.'}
      </p>

      <div className="mt-6">
        {isFiltered ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="glass-chip rounded-full px-5 py-2 text-sm font-medium text-ink transition-colors focus-visible:outline-2 focus-visible:outline-accent"
          >
            Clear search
          </button>
        ) : (
          <Link
            to="/add"
            className="inline-flex items-center gap-2 rounded-full bg-primary-bg px-5 py-2.5 text-sm font-medium text-primary-ink transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="h-4 w-4" />
            Add your first tool
          </Link>
        )}
      </div>
    </div>
  );
}
