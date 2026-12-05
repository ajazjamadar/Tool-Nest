import { useCallback, useEffect, useMemo, useState } from 'react';
import { Layers, Plus, Search, X } from 'lucide-react';
import type { ToolEntry, ToolFormValues } from './types/tool';
import { isSupabaseConfigured } from './lib/supabase';
import { createTool, deleteTool, fetchTools, updateTool } from './lib/toolsApi';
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

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<ToolEntry | null>(null);
  const [deletingTool, setDeletingTool] = useState<ToolEntry | null>(null);

  const loadDirectory = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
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
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                ToolNest
              </h1>
              <p className="text-xs text-slate-500">Your personal AI tools directory</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            disabled={!isSupabaseConfigured}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add tool</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <section className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              aria-label="Search tools by name or description"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search by name or description..."
              disabled={!isSupabaseConfigured && Boolean(loadError)}
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {!isLoading && !loadError && (
            <p className="text-sm text-slate-500">
              {searchQuery.trim()
                ? `Showing ${filteredTools.length} of ${tools.length} ${
                    tools.length === 1 ? 'tool' : 'tools'
                  }`
                : `${tools.length} ${tools.length === 1 ? 'tool' : 'tools'} cataloged`}
            </p>
          )}
        </section>

        {isLoading ? (
          <LoadingGrid />
        ) : loadError ? (
          <ErrorState
            message={loadError}
            isConfigError={!isSupabaseConfigured}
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

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        ToolNest &mdash; Catalog and organize AI tools you discover.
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
