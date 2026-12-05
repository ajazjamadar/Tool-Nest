import { AlertCircle, Database, Plus, RefreshCw, SearchX, Sparkles } from 'lucide-react';

export function LoadingGrid() {
  return (
    <div
      aria-label="Loading tools"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 animate-pulse"
        >
          <div>
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-xl bg-slate-200" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="h-3 w-1/3 rounded bg-slate-100" />
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-5/6 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-3">
            <div className="h-6 w-14 rounded-lg bg-slate-100" />
            <div className="h-6 w-16 rounded-lg bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface ErrorStateProps {
  message: string;
  isConfigError?: boolean;
  onRetry?: () => void;
}

export function ErrorState({ message, isConfigError = false, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-xs"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
        {isConfigError ? <Database className="h-6 w-6" /> : <AlertCircle className="h-6 w-6" />}
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">
        {isConfigError ? 'Connect Supabase to get started' : 'Unable to load tools'}
      </h2>
      <p className="mt-2 text-sm text-slate-600 leading-relaxed">{message}</p>

      {isConfigError ? (
        <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-4 text-left text-xs text-slate-700 space-y-1.5">
          <p className="font-semibold text-slate-900">Quick setup:</p>
          <p>
            1. Copy <code className="rounded bg-slate-200/70 px-1.5 py-0.5">.env.example</code> to{' '}
            <code className="rounded bg-slate-200/70 px-1.5 py-0.5">.env</code>.
          </p>
          <p>
            2. Add your <code className="rounded bg-slate-200/70 px-1.5 py-0.5">VITE_SUPABASE_URL</code>{' '}
            and <code className="rounded bg-slate-200/70 px-1.5 py-0.5">VITE_SUPABASE_ANON_KEY</code>.
          </p>
          <p>
            3. Run <code className="rounded bg-slate-200/70 px-1.5 py-0.5">supabase/schema.sql</code>{' '}
            in the Supabase SQL Editor and restart the dev server.
          </p>
        </div>
      ) : (
        onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
        )
      )}
    </div>
  );
}

interface EmptyStateProps {
  searchQuery: string;
  onAddTool: () => void;
  onClearSearch: () => void;
}

export function EmptyState({ searchQuery, onAddTool, onClearSearch }: EmptyStateProps) {
  const hasSearch = searchQuery.trim().length > 0;

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
        {hasSearch ? <SearchX className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
      </div>
      <h2 className="mt-4 text-lg font-semibold text-slate-900">
        {hasSearch ? 'No matching AI tools' : 'Your ToolNest catalog is empty'}
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {hasSearch
          ? `No tools matched "${searchQuery.trim()}". Try a different name or keyword.`
          : 'Start cataloging AI tools you discover with their logo, description, and website link.'}
      </p>

      <div className="mt-6">
        {hasSearch ? (
          <button
            type="button"
            onClick={onClearSearch}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Clear search
          </button>
        ) : (
          <button
            type="button"
            onClick={onAddTool}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add your first tool
          </button>
        )}
      </div>
    </div>
  );
}
