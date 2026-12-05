import { useCallback, useEffect, useState } from 'react';
import { Moon, Plus, Sun } from 'lucide-react';
import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import type { ToolEntry, ToolFormValues } from './types/tool';
import { isSupabaseConfigured } from './lib/supabase';
import {
  createTool,
  deleteTool,
  fetchTools,
  SchemaNotInitializedError,
  updateTool,
} from './lib/toolsApi';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { HomePage } from './pages/HomePage';
import { ToolsPage } from './pages/ToolsPage';
import { AddToolPage } from './pages/AddToolPage';
import { EditToolPage } from './pages/EditToolPage';
import { AboutPage } from './pages/AboutPage';

type ThemeMode = 'light' | 'dark';
const THEME_STORAGE_KEY = 'toolnest-theme';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  return 'light';
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [tools, setTools] = useState<ToolEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errorVariant, setErrorVariant] = useState<'config' | 'schema' | 'network'>('network');
  const [deletingTool, setDeletingTool] = useState<ToolEntry | null>(null);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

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

  const handleCreateTool = async (values: ToolFormValues, logoFile: File | null) => {
    const created = await createTool(values, logoFile);
    setTools((prev) => [created, ...prev]);
  };

  const handleUpdateTool = async (
    tool: ToolEntry,
    values: ToolFormValues,
    logoFile: File | null,
  ) => {
    const updated = await updateTool(tool.id, values, {
      logoFile,
      previousLogoUrl: tool.logo_url,
    });
    setTools((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleConfirmDelete = async (tool: ToolEntry) => {
    await deleteTool(tool);
    setTools((prev) => prev.filter((item) => item.id !== tool.id));
  };

  const canBrowse = isSupabaseConfigured && !loadError;

  return (
    <div className="relative min-h-screen flex flex-col text-ink">
      <div aria-hidden="true" className="glass-backdrop fixed inset-0 -z-10" />

      <header className="sticky top-0 z-30 px-4 pt-3 sm:px-6 sm:pt-4">
        <div className="glass-bar mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5 sm:rounded-full sm:px-5">
          <Link
            to="/"
            className="font-serif text-xl font-medium tracking-tight text-ink sm:text-[22px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent rounded-md"
          >
            ToolNest
          </Link>

          <nav
            aria-label="Primary"
            className="order-3 flex w-full items-center justify-center gap-1 border-t border-divider pt-2 sm:order-2 sm:w-auto sm:border-t-0 sm:pt-0"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                  isActive ? 'glass-nav-active' : 'text-ink-muted hover:text-ink'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/tools"
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                  isActive ? 'glass-nav-active' : 'text-ink-muted hover:text-ink'
                }`
              }
            >
              Tools
            </NavLink>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                  isActive ? 'glass-nav-active' : 'text-ink-muted hover:text-ink'
                }`
              }
            >
              About
            </NavLink>
          </nav>

          <div className="order-2 flex items-center gap-2 sm:order-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink transition-colors focus-visible:outline-2 focus-visible:outline-accent"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Dark</span>
                </>
              )}
            </button>

            {canBrowse ? (
              <Link
                to="/add"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-bg px-4 py-1.5 text-sm font-medium text-primary-ink transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Plus className="h-4 w-4" />
                <span>Add a tool</span>
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary-bg px-4 py-1.5 text-sm font-medium text-primary-ink opacity-45 cursor-not-allowed"
              >
                <Plus className="h-4 w-4" />
                <span>Add a tool</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-14 pt-10 sm:px-6 sm:pt-12">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage toolCount={tools.length} isLoading={isLoading} canBrowse={canBrowse} />
            }
          />
          <Route
            path="/tools"
            element={
              <ToolsPage
                tools={tools}
                isLoading={isLoading}
                loadError={loadError}
                errorVariant={errorVariant}
                canBrowse={canBrowse}
                onRetry={() => void loadDirectory()}
                onRequestDelete={setDeletingTool}
              />
            }
          />
          <Route
            path="/add"
            element={
              <AddToolPage
                loadError={loadError}
                errorVariant={errorVariant}
                onRetry={() => void loadDirectory()}
                onCreate={handleCreateTool}
              />
            }
          />
          <Route
            path="/tools/:id/edit"
            element={
              <EditToolPage
                tools={tools}
                isLoading={isLoading}
                loadError={loadError}
                errorVariant={errorVariant}
                onRetry={() => void loadDirectory()}
                onUpdate={handleUpdateTool}
              />
            }
          />
          <Route
            path="/about"
            element={<AboutPage toolCount={tools.length} canBrowse={canBrowse} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="glass-footer py-5 text-center text-xs text-ink-subtle">
        ToolNest &middot; Curated AI Tools Library
      </footer>

      <DeleteConfirmModal
        tool={deletingTool}
        onCancel={() => setDeletingTool(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default App;
