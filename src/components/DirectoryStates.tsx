import { AlertCircle, BookOpen, Database, Plus, RefreshCw, SearchX } from 'lucide-react';

export function LoadingGrid() {
  return (
    <div
      aria-label="Loading tools"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col justify-between rounded-lg border border-rule bg-card animate-pulse"
        >
          <div className="p-5">
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-md bg-stone" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 w-2/3 rounded-sm bg-stone" />
                <div className="h-3 w-1/3 rounded-sm bg-stone/70" />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-3 w-full rounded-sm bg-stone/80" />
              <div className="h-3 w-5/6 rounded-sm bg-stone/80" />
              <div className="h-3 w-2/3 rounded-sm bg-stone/60" />
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-rule bg-paper/55 px-4 py-2.5 rounded-b-lg">
            <div className="h-5 w-12 rounded-md bg-stone" />
            <div className="h-5 w-14 rounded-md bg-stone" />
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
      className="mx-auto max-w-xl rounded-lg border border-danger-rule bg-card p-8 text-center"
    >
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-danger-rule bg-danger-tint text-danger">
        {isSetupGuide ? <Database className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
      </div>
      <h2 className="mt-4 font-serif text-xl font-medium text-ink">{heading}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{message}</p>

      {variant === 'config' && (
        <ol className="mt-5 space-y-2 rounded-md border border-rule bg-paper p-4 text-left text-xs leading-relaxed text-ink-muted">
          <li className="font-semibold text-ink uppercase tracking-wider text-[11px]">
            Setup checklist
          </li>
          <li>
            1. Copy <code className="rounded-sm bg-stone px-1.5 py-0.5 text-ink">.env.example</code>{' '}
            to <code className="rounded-sm bg-stone px-1.5 py-0.5 text-ink">.env</code>.
          </li>
          <li>
            2. Add your{' '}
            <code className="rounded-sm bg-stone px-1.5 py-0.5 text-ink">VITE_SUPABASE_URL</code>{' '}
            and{' '}
            <code className="rounded-sm bg-stone px-1.5 py-0.5 text-ink">
              VITE_SUPABASE_ANON_KEY
            </code>
            .
          </li>
          <li>
            3. Run{' '}
            <code className="rounded-sm bg-stone px-1.5 py-0.5 text-ink">supabase/schema.sql</code>{' '}
            in the Supabase SQL Editor and restart the dev server.
          </li>
        </ol>
      )}

      {variant === 'schema' && (
        <ol className="mt-5 space-y-2 rounded-md border border-rule bg-paper p-4 text-left text-xs leading-relaxed text-ink-muted">
          <li className="font-semibold text-ink uppercase tracking-wider text-[11px]">
            Database setup
          </li>
          <li>1. Open your Supabase project dashboard and go to the SQL Editor.</li>
          <li>
            2. Paste the contents of{' '}
            <code className="rounded-sm bg-stone px-1.5 py-0.5 text-ink">supabase/schema.sql</code>{' '}
            and click Run.
          </li>
          <li>3. Click Retry connection below once the SQL completes.</li>
        </ol>
      )}

      {variant !== 'config' && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-rule-strong bg-paper px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-stone focus-visible:outline-2 focus-visible:outline-accent"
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
  onAddTool: () => void;
  onClearFilters: () => void;
}

export function EmptyState({
  searchQuery,
  hasActiveFilter = false,
  onAddTool,
  onClearFilters,
}: EmptyStateProps) {
  const hasSearch = searchQuery.trim().length > 0;
  const isFiltered = hasSearch || hasActiveFilter;

  return (
    <div className="mx-auto max-w-md rounded-lg border border-dashed border-rule-strong bg-card p-10 text-center">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md border border-rule bg-stone text-ink-muted">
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
            className="rounded-full border border-rule-strong bg-card px-5 py-2 text-sm font-medium text-ink transition-colors hover:bg-stone focus-visible:outline-2 focus-visible:outline-accent"
          >
            Clear search
          </button>
        ) : (
          <button
            type="button"
            onClick={onAddTool}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="h-4 w-4" />
            Add your first tool
          </button>
        )}
      </div>
    </div>
  );
}
