import { ArrowRight, BookOpen, Layers, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

interface HomePageProps {
  toolCount: number;
  isLoading: boolean;
  canBrowse: boolean;
}

export function HomePage({ toolCount, isLoading, canBrowse }: HomePageProps) {
  return (
    <div className="space-y-8">
      <section aria-labelledby="home-heading" className="glass-panel rounded-2xl p-8 sm:p-12 text-center">
        <p className="glass-chip inline-flex items-center rounded-full px-3.5 py-1 text-[11px] font-medium uppercase tracking-widest text-ink-muted tabular-nums">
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

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
          ToolNest keeps your favorite AI products organized in one searchable directory—complete
          with logos, concise descriptions, and direct links.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/tools"
            className="inline-flex items-center gap-2 rounded-full bg-primary-bg px-6 py-2.5 text-sm font-medium text-primary-ink transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>Browse tools</span>
            <ArrowRight className="h-4 w-4" />
          </Link>

          {canBrowse && (
            <Link
              to="/add"
              className="glass-chip inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium text-ink transition-colors focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Plus className="h-4 w-4" />
              <span>Add a tool</span>
            </Link>
          )}
        </div>
      </section>

      <section aria-label="Sections" className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <Link
          to="/tools"
          className="glass-card group flex flex-col justify-between rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <div>
            <div className="glass-logo flex h-10 w-10 items-center justify-center rounded-xl text-ink">
              <Layers className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-medium text-ink group-hover:text-accent transition-colors">
              Tools Directory
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Search by name or description, filter by topic, and open saved AI tools in a new tab.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-accent">
            Open directory
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          to="/add"
          className="glass-card group flex flex-col justify-between rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <div>
            <div className="glass-logo flex h-10 w-10 items-center justify-center rounded-xl text-ink">
              <Plus className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-medium text-ink group-hover:text-accent transition-colors">
              Add a Tool
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Catalog a new AI product with its name, logo URL or image upload, summary, and link.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-accent">
            Add new entry
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>

        <Link
          to="/about"
          className="glass-card group flex flex-col justify-between rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <div>
            <div className="glass-logo flex h-10 w-10 items-center justify-center rounded-xl text-ink">
              <BookOpen className="h-5 w-5" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-medium text-ink group-hover:text-accent transition-colors">
              About ToolNest
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Learn what ToolNest is built for and how your personal AI tool collection stays tidy.
            </p>
          </div>
          <span className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-accent">
            Read more
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>
    </div>
  );
}
