import { ArrowRight, BookOpen, Layers, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HomePageProps {
  toolCount: number;
  isLoading: boolean;
  canBrowse: boolean;
}

export function HomePage({ toolCount, isLoading, canBrowse }: HomePageProps) {
  return (
    <div className="space-y-6">
      <section
        aria-labelledby="home-heading"
        className="editorial-container relative overflow-hidden rounded-2xl p-8 text-center sm:rounded-[28px] sm:p-14"
      >
        <div
          aria-hidden="true"
          className="editorial-glow pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/3 rounded-full blur-3xl"
        />

        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-tint px-3.5 py-1 text-[11px] font-medium uppercase tracking-widest text-accent tabular-nums">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {!isLoading && canBrowse
              ? `Curated AI Library · ${toolCount} ${toolCount === 1 ? 'tool' : 'tools'}`
              : 'Curated AI Library'}
          </p>

          <h1
            id="home-heading"
            className="mx-auto mt-4 max-w-2xl font-serif text-3xl font-medium tracking-tight text-ink sm:text-5xl leading-[1.12]"
          >
            A calm, personal home for the AI tools you discover.
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
            ToolNest keeps your favorite AI products organized in one searchable directory—complete
            with logos, concise descriptions, and direct links.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 rounded-full bg-primary-bg px-6 py-3 text-sm font-medium text-primary-ink transition-all hover:bg-primary-bg-hover"
            >
              <span>Browse tools</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {canBrowse && (
              <Link
                to="/add"
                className="editorial-chip inline-flex items-center gap-1.5 rounded-full px-6 py-3 text-sm font-medium text-ink transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Add a tool</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Sections" className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Link
          to="/tools"
          className="editorial-card group flex flex-col justify-between rounded-2xl p-6 shadow-lg"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="editorial-logo flex h-10 w-10 items-center justify-center rounded-xl text-ink">
                <Layers className="h-5 w-5" />
              </div>
              <span className="font-mono text-xs text-ink-subtle">01</span>
            </div>
            <h2 className="mt-5 font-editorial text-xl font-medium text-ink transition-colors group-hover:text-accent">
              Tools Directory
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Search by name or description, filter by topic, and open saved AI tools in a new tab.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs text-accent">
            Open directory
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          to="/add"
          className="editorial-card group flex flex-col justify-between rounded-2xl p-6 shadow-lg"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="editorial-logo flex h-10 w-10 items-center justify-center rounded-xl text-ink">
                <Plus className="h-5 w-5" />
              </div>
              <span className="font-mono text-xs text-ink-subtle">02</span>
            </div>
            <h2 className="mt-5 font-editorial text-xl font-medium text-ink transition-colors group-hover:text-accent">
              Add a Tool
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Catalog a new AI product with its name, logo URL or image upload, summary, and link.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs text-accent">
            Add new entry
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          to="/about"
          className="editorial-card group flex flex-col justify-between rounded-2xl p-6 shadow-lg"
        >
          <div>
            <div className="flex items-center justify-between">
              <div className="editorial-logo flex h-10 w-10 items-center justify-center rounded-xl text-ink">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="font-mono text-xs text-ink-subtle">03</span>
            </div>
            <h2 className="mt-5 font-editorial text-xl font-medium text-ink transition-colors group-hover:text-accent">
              About ToolNest
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Learn about the creator, engineering focus, and what ToolNest is built to organize.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs text-accent">
            Read more
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>
    </div>
  );
}
