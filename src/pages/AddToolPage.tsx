import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { ToolFormValues } from '../types/tool';
import { ToolForm } from '../components/ToolForm';
import { ErrorState } from '../components/DirectoryStates';

interface AddToolPageProps {
  loadError: string | null;
  errorVariant: 'config' | 'schema' | 'network';
  onRetry: () => void;
  onCreate: (values: ToolFormValues, logoFile: File | null) => Promise<void>;
}

export function AddToolPage({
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

  return (
    <section aria-labelledby="add-tool-heading" className="mx-auto max-w-2xl">
      <Link
        to="/tools"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent rounded-md"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to tools
      </Link>

      {loadError ? (
        <div className="mt-6">
          <ErrorState message={loadError} variant={errorVariant} onRetry={onRetry} />
        </div>
      ) : (
        <div className="editorial-container mt-5 rounded-2xl p-6 sm:rounded-[28px] sm:p-8">
          <div className="border-b border-divider pb-4 mb-6">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-accent">
              New Entry
            </p>
            <h1
              id="add-tool-heading"
              className="mt-1 font-serif text-2xl font-medium text-ink"
            >
              Add a new AI tool
            </h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              Save an AI product with its logo, short summary, and website link.
            </p>
          </div>

          <ToolForm onCancel={() => navigate('/tools')} onSubmit={handleSubmit} />
        </div>
      )}
    </section>
  );
}
