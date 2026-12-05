import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import type { ToolEntry, ToolFormValues } from './types/tool';
import { isSupabaseConfigured } from './lib/supabase';
import {
  createTool,
  deleteTool,
  fetchTools,
  SchemaNotInitializedError,
  updateTool,
} from './lib/toolsApi';
import { filterTools } from './lib/validation';
import { ToolCard } from './components/ToolCard';
import { ToolFormModal } from './components/ToolFormModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EmptyState, ErrorState, LoadingGrid } from './components/DirectoryStates';

export function App() {
  const [tools, setTools] = useState<ToolEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errorVariant, setErrorVariant] = useState<'config' | 'schema' | 'network'>('network');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<ToolEntry | null>(null);
  const [deletingTool, setDeletingTool] = useState<ToolEntry | null>(null);

  const loadDirectory = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      setErrorVariant('config');
      setLoadError(
        'Missing Supabase environment variables. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to connect your database.',
      );
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    try {
      const data = await fetchTools();
      setTools(data);
    } catch (err) {
      const isSchemaError =
        err instanceof SchemaNotInitializedError ||
        (err instanceof Error && err.name === 'SchemaNotInitializedError');
      setErrorVariant(isSchemaError ? 'schema' : 'network');
      setLoadError(
        err instanceof Error ? err.message : 'An unexpected error occurred while loading tools.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  const filteredTools = useMemo(
    () => filterTools(tools, searchQuery),
    [tools, searchQuery],
  );

  const handleOpenAddModal = () => {
    setEditingTool(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (tool: ToolEntry) => {
    setEditingTool(tool);
    setIsFormOpen(true);
  };

  const handleCloseFormModal = () => {
    setIsFormOpen(false);
    setEditingTool(null);
  };

  const handleFormSubmit = async (values: ToolFormValues, logoFile: File | null) => {
    if (editingTool) {
      const updated = await updateTool(editingTool.id, values, {
        logoFile,
        previousLogoUrl: editingTool.logo_url,
      });
      setTools((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } else {
      const created = await createTool(values, logoFile);
      setTools((prev) => [created, ...prev]);
    }
  };

  const handleConfirmDelete = async (tool: ToolEntry) => {
    await deleteTool(tool);
    setTools((prev) => prev.filter((item) => item.id !== tool.id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <header className="border-b border-rule bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div className="min-w-0">
            <h1 className="font-serif text-2xl font-medium tracking-tight text-ink sm:text-[28px] leading-none">
              ToolNest
            </h1>
            <p className="mt-1.5 text-xs text-ink-subtle sm:text-sm">
              A personal field guide to useful AI tools
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            disabled={!isSupabaseConfigured || Boolean(loadError)}
            className="inline-flex shrink-0 items-center gap-2 rounded-sm bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Plus className="h-4 w-4" />
            <span>Add tool</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <section
          aria-label="Directory controls"
          className="mb-7 flex flex-col gap-3 border-b border-rule pb-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="relative flex-1 max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            />
            <input
              type="search"
              aria-label="Search tools by name or description"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by name or description..."
              disabled={!isSupabaseConfigured || Boolean(loadError)}
              className="w-full rounded-sm border border-rule-strong bg-card py-2 pl-9 pr-9 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:bg-stone/70 disabled:cursor-not-allowed"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-ink-subtle transition-colors hover:bg-stone hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {!isLoading && !loadError && (
            <p className="text-xs font-medium uppercase tracking-wider text-ink-subtle tabular-nums">
              {searchQuery.trim()
                ? `${filteredTools.length} of ${tools.length} ${
                    tools.length === 1 ? 'entry' : 'entries'
                  }`
                : `${tools.length} ${tools.length === 1 ? 'entry' : 'entries'}`}
            </p>
          )}
        </section>

        {isLoading ? (
          <LoadingGrid />
        ) : loadError ? (
          <ErrorState
            message={loadError}
            variant={errorVariant}
            onRetry={() => void loadDirectory()}
          />
        ) : filteredTools.length === 0 ? (
          <EmptyState
            searchQuery={searchQuery}
            onAddTool={handleOpenAddModal}
            onClearSearch={() => setSearchQuery('')}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                onEdit={handleOpenEditModal}
                onDelete={setDeletingTool}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-rule bg-card py-5 text-center text-xs text-ink-subtle">
        ToolNest &middot; Curated AI Tools Directory
      </footer>

      <ToolFormModal
        isOpen={isFormOpen}
        editingTool={editingTool}
        onClose={handleCloseFormModal}
        onSubmit={handleFormSubmit}
      />

      <DeleteConfirmModal
        tool={deletingTool}
        onCancel={() => setDeletingTool(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default App;
