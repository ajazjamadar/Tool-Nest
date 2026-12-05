import { useNavigate } from 'react-router-dom';
import type { ToolEntry, ToolFormValues } from '../types/tool';
import { ToolForm } from '../components/ToolForm';
import { ErrorState } from '../components/DirectoryStates';

interface AddToolPageProps {
  categories: string[];
  loadError: string | null;
  errorVariant: 'config' | 'schema' | 'network';
  onRetry: () => void;
  onCreate: (values: ToolFormValues, logoFile: File | null) => Promise<ToolEntry>;
}

export function AddToolPage({
  categories,
  loadError,
  errorVariant,
  onRetry,
  onCreate,
}: AddToolPageProps) {
  const navigate = useNavigate();

  const handleSubmit = async (values: ToolFormValues, logoFile: File | null) => {
    await onCreate(values, logoFile);
    navigate('/tools');
  };

  if (loadError) {
    return (
      <section aria-labelledby="add-tool-heading" className="mx-auto max-w-2xl">
        <ErrorState message={loadError} variant={errorVariant} onRetry={onRetry} />
      </section>
    );
  }

  return (
    <section aria-labelledby="add-tool-heading" className="mx-auto max-w-2xl">
      <div className="archive-enter-1 archive-panel rounded-xl p-6 sm:p-8">
        <div className="border-b border-divider pb-5 mb-6">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-accent">
            Add to Directory
          </p>
          <h1
            id="add-tool-heading"
            className="mt-1.5 font-sans text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
          >
            Add an AI tool or MCP
          </h1>
          <p className="mt-1.5 text-sm text-ink-muted">
            Choose an entry type, then add the details for an AI tool or MCP server.
          </p>
        </div>

        <ToolForm
          categories={categories}
          onCancel={() => navigate('/tools')}
          onSubmit={handleSubmit}
        />
      </div>
    </section>
  );
}
