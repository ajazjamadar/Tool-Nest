import { ArrowUpRight, Github, Link2, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ToolEntry } from '../types/tool';
import { getDisplayHostname, getPrimaryTopicLabel, isValidHttpUrl } from '../lib/validation';
import { ToolLogo } from './ToolLogo';

interface ToolCardProps {
  tool: ToolEntry;
  onDelete: (tool: ToolEntry) => void;
}

export function ToolCard({ tool, onDelete }: ToolCardProps) {
  const isMcp = tool.entry_type === 'mcp';
  const safeHref =
    tool.website_url && isValidHttpUrl(tool.website_url) ? tool.website_url : undefined;
  const safeGitHubHref =
    tool.github_url && isValidHttpUrl(tool.github_url) ? tool.github_url : undefined;
  const primaryHref = safeHref ?? safeGitHubHref;
  const primaryLinkLabel = safeHref ? 'Visit website' : 'Visit repository';
  const hostname = tool.website_url ? getDisplayHostname(tool.website_url) : null;
  const topicLabel = getPrimaryTopicLabel(tool);

  return (
    <article className="archive-card group flex flex-col justify-between rounded-xl">
      {isMcp ? (
        <div className="flex flex-1 flex-col rounded-t-xl p-5">
          <div className="flex items-start gap-3.5">
            <ToolLogo name={tool.name} logoUrl={null} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h2 className="truncate font-sans text-2xl leading-tight text-ink">{tool.name}</h2>
                <span className="rounded-md border border-accent-border bg-accent-tint px-2 py-0.5 text-[11px] font-medium text-accent">
                  MCP
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-subtle">Model Context Protocol server</p>
            </div>
          </div>
          <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {tool.short_description}
          </p>
          {tool.available_in?.length ? (
            <div className="mt-auto pt-4">
              <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-ink-subtle">
                Available in
              </p>
              <div className="flex flex-wrap gap-1.5">
                {tool.available_in.map((app) => (
                  <span
                    key={app}
                    className="archive-chip rounded-md px-2 py-0.5 text-[11px] font-medium text-ink-muted"
                  >
                    {app}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <a
          href={primaryHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open ${tool.name} ${safeHref ? 'website' : 'repository'} in a new tab`}
          className="flex flex-1 flex-col rounded-t-xl p-5 focus:outline-none"
        >
          <div className="flex items-start gap-3.5">
            <ToolLogo name={tool.name} logoUrl={tool.logo_url} size="md" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h2 className="truncate font-sans text-2xl leading-tight text-ink transition-colors group-hover:text-accent">
                  {tool.name}
                </h2>
                <div className="flex shrink-0 items-center gap-1.5">
                  {topicLabel && (
                    <span className="archive-chip rounded-md px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                      {topicLabel}
                    </span>
                  )}
                  {tool.is_premium && (
                    <span className="rounded-md border border-accent-border bg-accent-tint px-2 py-0.5 text-[11px] font-medium text-accent">
                      Pro
                    </span>
                  )}
                </div>
              </div>

              {hostname && (
                <p className="mt-1 inline-flex max-w-full items-center gap-1.5 text-xs text-ink-subtle">
                  <Link2 className="h-3 w-3 shrink-0 text-accent" />
                  <span className="truncate">{hostname}</span>
                </p>
              )}
            </div>
          </div>

          <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
            {tool.short_description}
          </p>

          <div className="mt-auto flex items-center gap-1 pt-4 text-xs font-medium text-accent">
            <span className="underline-offset-4 group-hover:underline">{primaryLinkLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </a>
      )}

      <div className="flex items-center justify-between gap-1.5 border-t border-divider bg-surface-2/40 px-4 py-2.5 rounded-b-xl">
        {safeGitHubHref ? (
          <a
            href={safeGitHubHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${tool.name} GitHub repository in a new tab`}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-1.5">
          <Link
            to={`/tools/${tool.id}/edit`}
            aria-label={`Edit ${tool.name}`}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </Link>
          <button
            type="button"
            onClick={() => onDelete(tool)}
            aria-label={`Delete ${tool.name}`}
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-danger-tint hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </article>
  );
}
