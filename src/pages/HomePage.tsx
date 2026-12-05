import { ArrowRight, BookmarkCheck, Search, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ToolEntry } from '../types/tool';
import { ArchiveCardsArtwork } from '../components/ArchiveMark';

interface HomePageProps {
  tools: ToolEntry[];
  isLoading: boolean;
  canBrowse: boolean;
}

export function HomePage({ tools, isLoading, canBrowse }: HomePageProps) {
  return (
    <div className="space-y-14 sm:space-y-20">
      <section
        aria-labelledby="home-heading"
        className="relative isolate grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl border border-divider bg-surface px-5 py-9 shadow-xl sm:px-8 sm:py-12 lg:grid-cols-2 lg:gap-8 lg:px-12 lg:py-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 -z-10 h-80 w-80 rounded-full bg-accent/10 blur-3xl"
        />
        <div className="text-left">
          <div className="archive-enter-1 inline-flex items-center gap-2 rounded-full border border-accent-border bg-accent-tint px-3 py-1.5">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
            <p className="text-xs font-medium text-accent tabular-nums">
              {!isLoading && canBrowse
                ? `${tools.length} ${tools.length === 1 ? 'tool' : 'tools'} saved`
                : 'Your personal AI toolkit'}
            </p>
          </div>

          <h1
            id="home-heading"
            className="archive-enter-2 mt-6 max-w-xl font-sans text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[56px]"
          >
            Your AI tools, all in one place.
          </h1>

          <p className="archive-enter-3 mt-5 max-w-lg text-base leading-7 text-ink-muted">
            Save useful tools as you find them. Keep their websites and GitHub repositories close,
            and build a collection that is easy to revisit.
          </p>

          <div className="archive-enter-4 mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 rounded-lg bg-accent-fill px-5 py-3 text-sm font-semibold text-accent-ink shadow-sm transition-colors hover:bg-accent-fill-hover"
            >
              <span>Browse tools</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {canBrowse ? (
              <Link
                to="/add"
                className="archive-chip inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold text-ink"
              >
                Add a tool
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="archive-chip inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold text-ink opacity-45 cursor-not-allowed"
              >
                Add a tool
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-divider bg-surface-2/50 px-2 py-3 sm:px-4">
          <ArchiveCardsArtwork toolCount={!isLoading && canBrowse ? tools.length : undefined} />
        </div>
      </section>

      <section aria-labelledby="home-benefits-heading">
        <div className="mb-6 max-w-xl">
          <p className="text-sm font-semibold text-accent">Simple to use</p>
          <h2
            id="home-benefits-heading"
            className="mt-2 font-sans text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Keep the tools you use close.
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <article className="archive-card rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-tint text-accent">
              <BookmarkCheck aria-hidden="true" className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-sans text-base font-semibold text-ink">Save what you find</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Add a tool with its website, a short description, and an optional repository link.
            </p>
          </article>

          <article className="archive-card rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-tint text-accent">
              <Search aria-hidden="true" className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-sans text-base font-semibold text-ink">Find it quickly</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Search your saved tools by name or description whenever you need them.
            </p>
          </article>

          <article className="archive-card rounded-2xl p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-tint text-accent">
              <Sparkles aria-hidden="true" className="h-5 w-5" />
            </div>
            <h3 className="mt-4 font-sans text-base font-semibold text-ink">Make it yours</h3>
            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Keep your personal collection organized and mark Pro tools at a glance.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
