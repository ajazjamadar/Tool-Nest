import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Link2, Loader2, Upload } from 'lucide-react';
import type { ToolEntry, ToolFormErrors, ToolFormValues } from '../types/tool';
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  validateLogoFile,
  validateToolForm,
} from '../lib/validation';
import { ToolLogo } from './ToolLogo';

interface ToolFormProps {
  editingTool?: ToolEntry | null;
  onCancel: () => void;
  onSubmit: (values: ToolFormValues, logoFile: File | null) => Promise<void>;
}

const EMPTY_VALUES: ToolFormValues = {
  name: '',
  logo_url: '',
  short_description: '',
  website_url: '',
};

export function ToolForm({ editingTool = null, onCancel, onSubmit }: ToolFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState<ToolFormValues>(EMPTY_VALUES);
  const [logoMode, setLogoMode] = useState<'url' | 'upload'>('url');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<ToolFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingTool) {
      setValues({
        name: editingTool.name,
        logo_url: editingTool.logo_url ?? '',
        short_description: editingTool.short_description,
        website_url: editingTool.website_url,
      });
    } else {
      setValues(EMPTY_VALUES);
    }

    setLogoMode('url');
    setLogoFile(null);
    setErrors({});
    setSubmitError(null);
    setIsSubmitting(false);
  }, [editingTool]);

  useEffect(() => {
    if (!logoFile) {
      setPreviewObjectUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(logoFile);
    setPreviewObjectUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [logoFile]);

  const activePreviewUrl =
    logoMode === 'upload'
      ? previewObjectUrl || values.logo_url.trim() || null
      : values.logo_url.trim() || null;

  const handleFieldChange = (field: keyof ToolFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;

    const fileError = validateLogoFile(file);
    if (fileError) {
      setErrors((prev) => ({ ...prev, logo_file: fileError }));
      setLogoFile(null);
      event.target.value = '';
      return;
    }

    setLogoFile(file);
    setErrors((prev) => ({ ...prev, logo_file: undefined, logo_url: undefined }));
    setSubmitError(null);
  };

  const handleClearLogo = () => {
    setLogoFile(null);
    setValues((prev) => ({ ...prev, logo_url: '' }));
    setErrors((prev) => ({ ...prev, logo_file: undefined, logo_url: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleModeSwitch = (nextMode: 'url' | 'upload') => {
    setLogoMode(nextMode);
    if (nextMode === 'url') {
      setLogoFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setErrors((prev) => ({ ...prev, logo_file: undefined }));
    } else {
      setErrors((prev) => ({ ...prev, logo_url: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationErrors = validateToolForm(values, { logoMode, logoFile });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await onSubmit(values, logoMode === 'upload' ? logoFile : null);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Something went wrong while saving this tool.',
      );
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-danger-rule bg-danger-tint px-4 py-3 text-sm text-danger"
        >
          {submitError}
        </div>
      )}

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="tool-name" className="block text-sm font-medium text-ink">
            Name <span className="text-danger">*</span>
          </label>
          <span className="text-xs text-ink-subtle tabular-nums">
            {values.name.length}/{MAX_NAME_LENGTH}
          </span>
        </div>
        <input
          id="tool-name"
          type="text"
          required
          maxLength={MAX_NAME_LENGTH}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'tool-name-error' : undefined}
          value={values.name}
          onChange={(event) => handleFieldChange('name', event.target.value)}
          placeholder="e.g., Perplexity, Cursor, Midjourney"
          className={`glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 ${
            errors.name
              ? 'border-danger focus:border-danger focus:ring-danger/15'
              : 'focus:border-accent focus:ring-accent/15'
          }`}
        />
        {errors.name && (
          <p id="tool-name-error" className="mt-1.5 text-xs text-danger">
            {errors.name}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="tool-description" className="block text-sm font-medium text-ink">
            Short description <span className="text-danger">*</span>
          </label>
          <span className="text-xs text-ink-subtle tabular-nums">
            {values.short_description.length}/{MAX_DESCRIPTION_LENGTH}
          </span>
        </div>
        <textarea
          id="tool-description"
          required
          rows={3}
          maxLength={MAX_DESCRIPTION_LENGTH}
          aria-invalid={Boolean(errors.short_description)}
          aria-describedby={errors.short_description ? 'tool-description-error' : undefined}
          value={values.short_description}
          onChange={(event) => handleFieldChange('short_description', event.target.value)}
          placeholder="What does this AI tool do and why is it worth keeping?"
          className={`glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 resize-none ${
            errors.short_description
              ? 'border-danger focus:border-danger focus:ring-danger/15'
              : 'focus:border-accent focus:ring-accent/15'
          }`}
        />
        {errors.short_description && (
          <p id="tool-description-error" className="mt-1.5 text-xs text-danger">
            {errors.short_description}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="tool-website" className="block text-sm font-medium text-ink">
          Website link <span className="text-danger">*</span>
        </label>
        <input
          id="tool-website"
          type="url"
          required
          aria-invalid={Boolean(errors.website_url)}
          aria-describedby={errors.website_url ? 'tool-website-error' : undefined}
          value={values.website_url}
          onChange={(event) => handleFieldChange('website_url', event.target.value)}
          placeholder="https://example.com"
          className={`glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 ${
            errors.website_url
              ? 'border-danger focus:border-danger focus:ring-danger/15'
              : 'focus:border-accent focus:ring-accent/15'
          }`}
        />
        {errors.website_url && (
          <p id="tool-website-error" className="mt-1.5 text-xs text-danger">
            {errors.website_url}
          </p>
        )}
      </div>

      <div className="glass-chip rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-ink">
            Logo <span className="text-xs font-normal text-ink-subtle">(optional)</span>
          </span>

          <div className="glass-chip inline-flex rounded-full p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => handleModeSwitch('url')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors ${
                logoMode === 'url'
                  ? 'bg-primary-bg text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              Image URL
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('upload')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors ${
                logoMode === 'upload'
                  ? 'bg-primary-bg text-primary-ink'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Upload
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3.5">
          <ToolLogo name={values.name || 'AI'} logoUrl={activePreviewUrl} size="lg" />

          <div className="min-w-0 flex-1">
            {logoMode === 'url' ? (
              <div>
                <input
                  id="tool-logo-url"
                  type="url"
                  aria-label="Logo image URL"
                  aria-invalid={Boolean(errors.logo_url)}
                  aria-describedby={errors.logo_url ? 'tool-logo-url-error' : undefined}
                  value={values.logo_url}
                  onChange={(event) => handleFieldChange('logo_url', event.target.value)}
                  placeholder="https://example.com/logo.png"
                  className={`glass-input w-full rounded-xl px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 ${
                    errors.logo_url
                      ? 'border-danger focus:border-danger focus:ring-danger/15'
                      : 'focus:border-accent focus:ring-accent/15'
                  }`}
                />
                {errors.logo_url && (
                  <p id="tool-logo-url-error" className="mt-1 text-xs text-danger">
                    {errors.logo_url}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <input
                  ref={fileInputRef}
                  id="tool-logo-file"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor="tool-logo-file"
                    className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-white/85"
                  >
                    <ImagePlus className="h-3.5 w-3.5 text-ink-muted" />
                    {logoFile ? 'Change image' : 'Choose image'}
                  </label>
                  {logoFile && (
                    <span className="truncate max-w-[180px] text-xs text-ink-muted">
                      {logoFile.name}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs text-ink-subtle">
                  PNG, JPG, WebP, GIF, or SVG up to 2 MB.
                </p>
                {errors.logo_file && (
                  <p className="mt-1 text-xs text-danger">{errors.logo_file}</p>
                )}
              </div>
            )}

            {(values.logo_url.trim() || logoFile) && (
              <button
                type="button"
                onClick={handleClearLogo}
                className="mt-1.5 text-xs font-medium text-ink-subtle transition-colors hover:text-danger"
              >
                Remove logo
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2.5 border-t border-divider pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="glass-chip rounded-full px-4 py-2 text-sm font-medium text-ink transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-full bg-primary-bg px-5 py-2 text-sm font-medium text-primary-ink transition-colors hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {editingTool ? 'Save changes' : 'Add tool'}
        </button>
      </div>
    </form>
  );
}
