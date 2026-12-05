import { ArrowUpRight, Pencil, Trash2 } from 'lucide-react';
import type { ToolEntry } from '../types/tool';
import { getDisplayHostname, isValidHttpUrl } from '../lib/validation';
import { ToolLogo } from './ToolLogo';

interface ToolCardProps {
  tool: ToolEntry;
  onEdit: (tool: ToolEntry) => void;
  onDelete: (tool: ToolEntry) => void;
}

export function ToolCard({ tool, onEdit, onDelete }: ToolCardProps) {
  const safeHref = isValidHttpUrl(tool.website_url) ? tool.website_url : undefined;
  const hostname = getDisplayHostname(tool.website_url);

  return (
    <article className="group flex flex-col justify-between rounded-md border border-rule bg-card transition-colors hover:border-rule-strong">
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${tool.name} website in a new tab`}
        className="flex flex-1 flex-col p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset rounded-t-md"
      >
        <div className="flex items-start gap-3.5">
          <ToolLogo name={tool.name} logoUrl={tool.logo_url} size="md" />
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="truncate font-serif text-[19px] leading-snug font-medium text-ink transition-colors group-hover:text-accent">
              {tool.name}
            </h2>
            <p className="mt-0.5 truncate text-xs text-ink-subtle">{hostname}</p>
          </div>
        </div>

        <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-ink-muted">
          {tool.short_description}
        </p>

        <div className="mt-auto pt-4 flex items-center gap-1 text-xs font-medium text-accent">
          <span className="underline-offset-4 group-hover:underline">Visit website</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </a>

      <div className="flex items-center justify-end gap-1 border-t border-rule bg-paper/50 px-3.5 py-2 rounded-b-md">
        <button
          type="button"
          onClick={() => onEdit(tool)}
          aria-label={`Edit ${tool.name}`}
          className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-stone hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(tool)}
          aria-label={`Delete ${tool.name}`}
          className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-danger-tint hover:text-danger focus-visible:outline-2 focus-visible:outline-danger"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>
    </article>
  );
}
