import { ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ToolEntry } from '../types/tool';
import { getDisplayHostname, getPrimaryTopicLabel, isValidHttpUrl } from '../lib/validation';
import { ToolLogo } from './ToolLogo';

interface ToolCardProps {
  tool: ToolEntry;
  onDelete: (tool: ToolEntry) => void;
}

export function ToolCard({ tool, onDelete }: ToolCardProps) {
  const safeHref = isValidHttpUrl(tool.website_url) ? tool.website_url : undefined;
  const hostname = getDisplayHostname(tool.website_url);
  const topicLabel = getPrimaryTopicLabel(tool);

  return (
    <article className="editorial-card group flex flex-col justify-between rounded-2xl shadow-lg">
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${tool.name} website in a new tab`}
        className="flex flex-1 flex-col p-5 focus:outline-none rounded-t-2xl"
      >
        <div className="flex items-start gap-3.5">
          <ToolLogo name={tool.name} logoUrl={tool.logo_url} size="md" />
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex items-start justify-between gap-2">
              <h2 className="truncate font-editorial text-xl leading-snug font-medium text-ink transition-colors group-hover:text-accent">
                {tool.name}
              </h2>
              {topicLabel && (
                <span className="editorial-chip shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wider text-ink-muted">
                  {topicLabel}
                </span>
              )}
            </div>
            <p className="mt-0.5 truncate font-mono text-xs text-ink-subtle">{hostname}</p>
          </div>
        </div>

        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-muted">
          {tool.short_description}
        </p>

        <div className="mt-auto pt-5 flex items-center gap-1.5 font-mono text-xs text-accent">
          <span className="underline-offset-4 group-hover:underline">Visit website</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </a>

      <div className="editorial-subbar flex items-center justify-end gap-1 px-4 py-2.5 rounded-b-2xl">
        <Link
          to={`/tools/${tool.id}/edit`}
          aria-label={`Edit ${tool.name}`}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-divider hover:text-ink"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Link>
        <button
          type="button"
          onClick={() => onDelete(tool)}
          aria-label={`Delete ${tool.name}`}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-danger-tint hover:text-danger"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>
    </article>
  );
}
