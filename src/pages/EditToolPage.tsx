import { Link, useNavigate, useParams } from 'react-router-dom';
import type { ToolEntry, ToolFormValues } from '../types/tool';
import { ToolForm } from '../components/ToolForm';
import { ErrorState } from '../components/DirectoryStates';

interface EditToolPageProps {
  categories: string[];
  tools: ToolEntry[];
  isLoading: boolean;
  loadError: string | null;
  errorVariant: 'config' | 'schema' | 'network';
  onRetry: () => void;
  onUpdate: (tool: ToolEntry, values: ToolFormValues, logoFile: File | null) => Promise<ToolEntry>;
}

export function EditToolPage({
  categories,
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

  if (isLoading) {
    return (
      <section aria-labelledby="edit-tool-heading" className="mx-auto max-w-2xl">
        <div className="archive-panel rounded-xl p-8 animate-pulse space-y-4">
          <div className="h-7 w-48 rounded bg-surface-2" />
          <div className="h-10 w-full rounded-md bg-surface-2" />
          <div className="h-24 w-full rounded-md bg-surface-2" />
        </div>
      </section>
    );
  }

  if (loadError) {
    return (
      <section aria-labelledby="edit-tool-heading" className="mx-auto max-w-2xl">
        <ErrorState message={loadError} variant={errorVariant} onRetry={onRetry} />
      </section>
    );
  }

  if (!editingTool) {
    return (
      <section aria-labelledby="edit-tool-heading" className="mx-auto max-w-2xl">
        <div className="archive-panel rounded-xl p-8 text-center">
          <h1 id="edit-tool-heading" className="font-sans text-2xl font-semibold text-ink">
            Tool entry not found
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            This tool may have been deleted or the link is no longer valid.
          </p>
          <Link
            to="/tools"
            className="mt-5 inline-flex items-center gap-2 rounded-md bg-accent-fill px-5 py-2 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-fill-hover"
          >
            Return to directory
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="edit-tool-heading" className="mx-auto max-w-2xl">
      <div className="archive-enter-1 archive-panel rounded-xl p-6 sm:p-8">
        <div className="border-b border-divider pb-5 mb-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
            Edit Entry
          </p>
          <h1
            id="edit-tool-heading"
            className="mt-1.5 font-sans text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
          >
            Edit {editingTool.name}
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Update the details stored for this catalog entry.
          </p>
        </div>

        <ToolForm
          categories={categories}
          editingTool={editingTool}
          onCancel={() => navigate('/tools')}
          onSubmit={handleSubmit}
        />
      </div>
    </section>
  );
}
