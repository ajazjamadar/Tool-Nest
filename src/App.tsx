import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, Github, Linkedin, Mail, Menu, Moon, Sun, X } from 'lucide-react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import type { ToolEntry, ToolFormValues } from './types/tool';
import { isSupabaseConfigured } from './lib/supabase';
import { getCategoryOptions } from './lib/validation';
import {
  createTool,
  deleteTool,
  fetchTools,
  SchemaNotInitializedError,
  updateTool,
} from './lib/toolsApi';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { ToolNestMark } from './components/ArchiveMark';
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
  return 'dark';
}

export function App() {
  const location = useLocation();
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [tools, setTools] = useState<ToolEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [errorVariant, setErrorVariant] = useState<'config' | 'schema' | 'network'>('network');
  const [deletingTool, setDeletingTool] = useState<ToolEntry | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors.
    }
  }, [theme]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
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
    setNotice(
      values.entry_type === 'mcp'
        ? `Added MCP "${created.name}" to your library.`
        : `Added "${created.name}" to your library.`,
    );
    return created;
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
    setNotice(
      values.entry_type === 'mcp'
        ? `Updated MCP "${updated.name}".`
        : `Updated "${updated.name}".`,
    );
    return updated;
  };

  const handleConfirmDelete = async (tool: ToolEntry) => {
    await deleteTool(tool);
    setTools((prev) => prev.filter((item) => item.id !== tool.id));
    setNotice(`Removed "${tool.name}" from your library.`);
  };

  const canBrowse = isSupabaseConfigured && !loadError;
  const aiTools = tools.filter((tool) => tool.entry_type !== 'mcp');
  const categories = getCategoryOptions(aiTools);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `border-b py-1 text-sm font-medium transition-colors ${
      isActive
        ? 'border-accent text-ink'
        : 'border-transparent text-ink-muted hover:text-ink'
    }`;

  return (
    <div className="relative min-h-screen flex flex-col text-ink">
      <div aria-hidden="true" className="archive-backdrop fixed inset-0 -z-10" />

      <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="archive-bar mx-auto w-full max-w-2xl rounded-2xl px-4 py-2 sm:w-fit sm:max-w-full sm:rounded-full sm:px-6 sm:py-2">
          <div className="flex items-center justify-between gap-4 sm:gap-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <Link
                to="/"
                className="inline-flex items-center gap-2 font-sans text-xl tracking-tight text-ink sm:text-[22px] rounded-sm"
              >
                <ToolNestMark />
                <span>ToolNest</span>
              </Link>

              <span
                aria-hidden="true"
                className="hidden h-4 w-px bg-divider-strong sm:block"
              />

              <nav aria-label="Primary" className="hidden items-center gap-6 sm:flex">
                <NavLink to="/" end className={navLinkClass}>
                  Home
                </NavLink>
                <NavLink to="/tools" className={navLinkClass}>
                  Tools
                </NavLink>
                <NavLink to="/about" className={navLinkClass}>
                  About
                </NavLink>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              {location.pathname !== '/' &&
                (canBrowse ? (
                  <Link
                    to="/add"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-accent-border bg-transparent px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent-tint sm:text-sm"
                  >
                    <span>Add a tool</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-divider-strong px-3.5 py-1.5 text-xs font-medium text-ink opacity-45 cursor-not-allowed sm:text-sm"
                  >
                    <span>Add a tool</span>
                  </button>
                ))}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="archive-chip inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-accent" />
                    <span className="hidden md:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-accent" />
                    <span className="hidden md:inline">Dark</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav"
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="archive-chip inline-flex h-8 w-8 items-center justify-center rounded-md text-ink sm:hidden"
              >
                {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav
              id="mobile-nav"
              aria-label="Mobile navigation"
              className="mt-2 border-t border-divider pt-2 sm:hidden"
            >
              <div className="flex flex-col gap-1">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-tint text-accent'
                        : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
                    }`
                  }
                >
                  Home
                </NavLink>
                <NavLink
                  to="/tools"
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-tint text-accent'
                        : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
                    }`
                  }
                >
                  Tools
                </NavLink>
                <NavLink
                  to="/about"
                  className={({ isActive }) =>
                    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-accent-tint text-accent'
                        : 'text-ink-muted hover:bg-surface-2 hover:text-ink'
                    }`
                  }
                >
                  About
                </NavLink>
              </div>
            </nav>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                tools={aiTools}
                isLoading={isLoading}
                canBrowse={canBrowse}
              />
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
                notice={notice}
                onDismissNotice={() => setNotice(null)}
                onRetry={() => void loadDirectory()}
                onRequestDelete={setDeletingTool}
              />
            }
          />
          <Route
            path="/add"
            element={
              <AddToolPage
                categories={categories}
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
                categories={categories}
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
            element={<AboutPage toolCount={aiTools.length} canBrowse={canBrowse} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {location.pathname === '/' && (
        <footer className="border-t border-divider bg-surface py-10 sm:py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
              <section aria-labelledby="footer-about-heading" className="col-span-2 sm:col-span-1">
                <h2 id="footer-about-heading" className="text-sm font-semibold text-ink">
                  About ToolNest
                </h2>
                <p className="mt-3 max-w-xs text-sm leading-6 text-ink-muted">
                  A simple place to save, organize, and revisit the AI tools you use.
                </p>
              </section>

              <nav aria-label="Footer explore links">
                <h2 className="text-sm font-semibold text-ink">Explore</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-ink-muted">
                  <li>
                    <Link to="/tools" className="hover:text-accent">
                      Browse tools
                    </Link>
                  </li>
                  {canBrowse && (
                    <li>
                      <Link to="/add" className="hover:text-accent">
                        Add a tool
                      </Link>
                    </li>
                  )}
                </ul>
              </nav>

              <nav aria-label="Footer about links">
                <h2 className="text-sm font-semibold text-ink">About</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-ink-muted">
                  <li>
                    <Link to="/about" className="hover:text-accent">
                      About the project
                    </Link>
                  </li>
                  <li>
                    <Link to="/about#about-developer-heading" className="hover:text-accent">
                      About the developer
                    </Link>
                  </li>
                </ul>
              </nav>

              <nav aria-label="Footer social links">
                <h2 className="text-sm font-semibold text-ink">Connect</h2>
                <ul className="mt-3 space-y-2.5 text-sm text-ink-muted">
                  <li>
                    <a
                      href="https://github.com/ajazjamadar"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 hover:text-accent"
                    >
                      <Github aria-hidden="true" className="h-4 w-4" />
                      GitHub
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://www.linkedin.com/in/md-ejazuddin-jamadar-359810258"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 hover:text-accent"
                    >
                      <Linkedin aria-hidden="true" className="h-4 w-4" />
                      LinkedIn
                      <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  </li>
                  <li>
                    <a
                      href="mailto:mdejazuddinjamadar@gmail.com"
                      className="inline-flex items-center gap-2 hover:text-accent"
                    >
                      <Mail aria-hidden="true" className="h-4 w-4" />
                      Email
                    </a>
                  </li>
                </ul>
              </nav>
            </div>

            <div className="mt-9 border-t border-divider pt-5 text-xs text-ink-subtle">
              © {new Date().getFullYear()} ToolNest
            </div>
          </div>
        </footer>
      )}

      <DeleteConfirmModal
        tool={deletingTool}
        onCancel={() => setDeletingTool(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default App;
