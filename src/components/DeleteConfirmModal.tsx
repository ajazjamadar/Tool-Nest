import { useEffect, useId, useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import type { ToolEntry } from '../types/tool';

interface DeleteConfirmModalProps {
  tool: ToolEntry | null;
  onCancel: () => void;
  onConfirm: (tool: ToolEntry) => Promise<void>;
}

export function DeleteConfirmModal({ tool, onCancel, onConfirm }: DeleteConfirmModalProps) {
  const titleId = useId();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsDeleting(false);
    setError(null);
  }, [tool]);

  useEffect(() => {
    if (!tool) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isDeleting) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tool, isDeleting, onCancel]);

  if (!tool) return null;

  const handleConfirm = async () => {
    setIsDeleting(true);
    setError(null);
    try {
      await onConfirm(tool);
      onCancel();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete tool.');
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div
        className="w-full max-w-md rounded-lg border border-rule-strong bg-card p-6 shadow-md"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-danger-rule bg-danger-tint text-danger">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="font-serif text-lg font-medium text-ink">
              Delete &ldquo;{tool.name}&rdquo;?
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              This will permanently remove this entry from your ToolNest directory.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-sm border border-danger-rule bg-danger-tint px-3.5 py-2.5 text-sm text-danger"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-rule pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-full border border-rule-strong bg-card px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-stone disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-full bg-danger px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-danger-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger disabled:opacity-60"
          >
            {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
            Delete tool
          </button>
        </div>
      </div>
    </div>
  );
}
