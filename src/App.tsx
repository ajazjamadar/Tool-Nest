import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUp, Plus, Search, X } from 'lucide-react';
import type { ToolEntry, ToolFormValues } from './types/tool';
import { isSupabaseConfigured } from './lib/supabase';
import {
  createTool,
  deleteTool,
  fetchTools,
  SchemaNotInitializedError,
  updateTool,
} from './lib/toolsApi';
import {
  browseTools,
  getAvailableTopics,
  type SortOption,
} from './lib/validation';
import { ToolCard } from './components/ToolCard';
import { ToolFormModal } from './components/ToolFormModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EmptyState, ErrorState, LoadingGrid } from './components/DirectoryStates';

type NavSection = 'tools' | 'about';

export function App() {
  const [tools, setTools] = useState<ToolEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTopicId, setActiveTopicId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errorVariant, setErrorVariant] = useState<'config' | 'schema' | 'network'>('network');
  const [activeSection, setActiveSection] = useState<NavSection>('tools');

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

  useEffect(() => {
    const syncSectionFromHash = () => {
      setActiveSection(window.location.hash === '#about' ? 'about' : 'tools');
    };
    syncSectionFromHash();
    window.addEventListener('hashchange', syncSectionFromHash);
    return () => window.removeEventListener('hashchange', syncSectionFromHash);
  }, []);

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

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveTopicId('all');
  };

  const canBrowse = isSupabaseConfigured && !loadError;

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink">
      <header className="sticky top-0 z-30 px-4 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-rule bg-card/95 px-4 py-2.5 shadow-[0_1px_3px_rgba(21,21,19,0.04)] backdrop-blur-sm sm:rounded-full sm:px-5">
          <a
            href="#tools"
            onClick={() => setActiveSection('tools')}
            className="font-serif text-xl font-medium tracking-tight text-ink sm:text-[22px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-xs"
          >
            ToolNest
          </a>

          <nav aria-label="Primary" className="order-3 flex w-full items-center justify-center gap-1 border-t border-rule pt-2 sm:order-2 sm:w-auto sm:border-t-0 sm:pt-0">
            <a
              href="#tools"
              onClick={() => setActiveSection('tools')}
              aria-current={activeSection === 'tools' ? 'location' : undefined}
              className={`rounded-full px-3.5 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                activeSection === 'tools'
                  ? 'bg-stone text-ink'
                  : 'text-ink-muted hover:text-ink hover:bg-stone/50'
              }`}
            >
              Tools
            </a>
            <a
              href="#about"
              onClick={() => setActiveSection('about')}
              aria-current={activeSection === 'about' ? 'location' : undefined}
              className={`rounded-full px-3.5 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                activeSection === 'about'
                  ? 'bg-stone text-ink'
                  : 'text-ink-muted hover:text-ink hover:bg-stone/50'
              }`}
            >
              About
            </a>
          </nav>

          <button
            type="button"
            onClick={handleOpenAddModal}
            disabled={!canBrowse}
            className="order-2 inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45 sm:order-3"
          >
            <Plus className="h-4 w-4" />
            <span>Add a tool</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-14 pt-10 sm:px-6 sm:pt-12">
        <section id="tools" aria-labelledby="tools-heading" className="scroll-mt-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center rounded-full border border-rule bg-card px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-ink-muted tabular-nums">
              {!isLoading && !loadError
                ? `Curated AI Library · ${tools.length} ${tools.length === 1 ? 'tool' : 'tools'}`
                : 'Curated AI Library'}
            </p>
            <h1
              id="tools-heading"
              className="mt-4 font-serif text-3xl font-medium tracking-tight text-ink sm:text-4xl lg:text-[42px] leading-[1.12]"
            >
              A quiet index of useful AI tools.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              Browse AI products by topic or keyword, see what each tool is built for, and keep
              your personal collection organized in one place.
            </p>
          </div>

          <div className="mt-9 mb-8 space-y-4 border-b border-rule pb-6">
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
                  className="w-full rounded-full border border-rule-strong bg-card py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-subtle transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:bg-stone/70 disabled:cursor-not-allowed"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-subtle transition-colors hover:bg-stone hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 sm:justify-end">
                {!isLoading && !loadError && (
                  <p className="text-xs font-medium text-ink-subtle tabular-nums">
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
                    className="rounded-full border border-rule-strong bg-card px-3 py-1.5 text-xs font-medium text-ink transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 disabled:opacity-50"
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
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors tabular-nums focus-visible:outline-2 focus-visible:outline-accent ${
                    activeTopicId === 'all'
                      ? 'border-ink bg-ink text-white'
                      : 'border-rule bg-card text-ink-muted hover:border-rule-strong hover:text-ink'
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
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors tabular-nums focus-visible:outline-2 focus-visible:outline-accent ${
                      activeTopicId === topic.id
                        ? 'border-ink bg-ink text-white'
                        : 'border-rule bg-card text-ink-muted hover:border-rule-strong hover:text-ink'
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
            <ErrorState
              message={loadError}
              variant={errorVariant}
              onRetry={() => void loadDirectory()}
            />
          ) : visibleTools.length === 0 ? (
            <EmptyState
              searchQuery={searchQuery}
              hasActiveFilter={activeTopicId !== 'all'}
              onAddTool={handleOpenAddModal}
              onClearFilters={handleClearFilters}
            />
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  onEdit={handleOpenEditModal}
                  onDelete={setDeletingTool}
                />
              ))}
            </div>
          )}
        </section>

        <section
          id="about"
          aria-labelledby="about-heading"
          className="mt-16 scroll-mt-24 border-t border-rule pt-12"
        >
          <div className="mx-auto max-w-3xl rounded-lg border border-rule bg-card p-6 sm:p-8">
            <p className="text-[11px] font-medium uppercase tracking-widest text-ink-subtle">
              About
            </p>
            <h2 id="about-heading" className="mt-2 font-serif text-2xl font-medium text-ink">
              About ToolNest
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
              ToolNest is a personal collection of useful AI tools worth revisiting. Rather than
              losing links across scattered tabs and bookmarks, it keeps every tool&apos;s logo,
              short summary, and direct website in a calm, searchable library you can maintain over
              time.
            </p>
            <div className="mt-5 text-xs font-medium">
              <a
                href="#tools"
                onClick={() => setActiveSection('tools')}
                className="inline-flex items-center gap-1 text-accent hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
              >
                <ArrowUp className="h-3.5 w-3.5" />
                Back to tools
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-rule bg-card py-5 text-center text-xs text-ink-subtle">
        ToolNest &middot; Curated AI Tools Library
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
