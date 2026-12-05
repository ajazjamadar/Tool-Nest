import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { ToolEntry, ToolFormValues } from '../types/tool';
import { ToolForm } from '../components/ToolForm';
import { ErrorState } from '../components/DirectoryStates';

interface EditToolPageProps {
  tools: ToolEntry[];
  isLoading: boolean;
  loadError: string | null;
  errorVariant: 'config' | 'schema' | 'network';
  onRetry: () => void;
  onUpdate: (tool: ToolEntry, values: ToolFormValues, logoFile: File | null) => Promise<void>;
}

export function EditToolPage({
  tools,
  isLoading,
  loadError,
  errorVariant,
  onRetry,
  onUpdate,
}: EditToolPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const editingTool = tools.find((item) => item.id === id) ?? null;

  const handleSubmit = async (values: ToolFormValues, logoFile: File | null) => {
    if (!editingTool) return;
    await onUpdate(editingTool, values, logoFile);
    navigate('/tools');
  };

  return (
    <section aria-labelledby="edit-tool-heading" className="mx-auto max-w-2xl">
      <Link
        to="/tools"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent rounded-md"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to tools
      </Link>

      {isLoading ? (
        <div className="editorial-container mt-5 rounded-2xl p-8 animate-pulse space-y-4">
          <div className="h-6 w-48 rounded bg-divider" />
          <div className="h-10 w-full rounded-xl bg-divider" />
          <div className="h-24 w-full rounded-xl bg-divider" />
        </div>
      ) : loadError ? (
        <div className="mt-6">
          <ErrorState message={loadError} variant={errorVariant} onRetry={onRetry} />
        </div>
      ) : !editingTool ? (
        <div className="editorial-container mt-5 rounded-2xl p-8 text-center">
          <h1 id="edit-tool-heading" className="font-editorial text-xl font-medium text-ink">
            Tool entry not found
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            This tool may have been deleted or the link is no longer valid.
          </p>
          <Link
            to="/tools"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary-bg px-6 py-2.5 text-sm font-medium text-primary-ink transition-colors hover:bg-primary-bg-hover"
          >
            Return to directory
          </Link>
        </div>
      ) : (
        <div className="editorial-container mt-5 rounded-2xl p-6 sm:rounded-[28px] sm:p-8">
          <div className="border-b border-divider pb-4 mb-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
              Edit Entry
            </p>
            <h1
              id="edit-tool-heading"
              className="mt-1.5 font-editorial text-2xl font-medium text-ink sm:text-3xl"
            >
              Edit {editingTool.name}
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              Update the details stored for this catalog entry.
            </p>
          </div>

          <ToolForm
            editingTool={editingTool}
            onCancel={() => navigate('/tools')}
            onSubmit={handleSubmit}
          />
        </div>
      )}
    </section>
  );
}
