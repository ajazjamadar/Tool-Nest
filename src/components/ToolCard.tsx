import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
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
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white shadow-xs transition-all hover:border-indigo-300 hover:shadow-md">
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${tool.name} website in a new tab`}
        className="flex flex-1 flex-col p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-t-2xl"
      >
        <div className="flex items-start gap-3.5">
          <ToolLogo name={tool.name} logoUrl={tool.logo_url} size="md" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
              {tool.name}
            </h2>
            <p className="mt-0.5 truncate text-xs text-slate-500">{hostname}</p>
          </div>
        </div>

        <p className="mt-3.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {tool.short_description}
        </p>

        <div className="mt-4 pt-2 flex items-center gap-1.5 text-xs font-medium text-indigo-600 group-hover:text-indigo-700">
          <span>Visit tool</span>
          <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </a>

      <div className="flex items-center justify-end gap-1 border-t border-slate-100 px-3 py-2.5">
        <button
          type="button"
          onClick={() => onEdit(tool)}
          aria-label={`Edit ${tool.name}`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(tool)}
          aria-label={`Delete ${tool.name}`}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </button>
      </div>
    </article>
  );
}
