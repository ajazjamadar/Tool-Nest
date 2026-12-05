import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ArrowLeft, ImagePlus, Link2, Loader2, Plus, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { EntryType, ToolEntry, ToolFormErrors, ToolFormValues } from '../types/tool';
import {
  MAX_CATEGORY_LENGTH,
  MAX_DESCRIPTION_LENGTH,
  MAX_NAME_LENGTH,
  getPrimaryTopicLabel,
  validateLogoFile,
  validateToolForm,
} from '../lib/validation';
import { ToolLogo } from './ToolLogo';

interface ToolFormProps {
  editingTool?: ToolEntry | null;
  categories?: string[];
  backTo?: string;
  onCancel: () => void;
  onSubmit: (values: ToolFormValues, logoFile: File | null) => Promise<void>;
}

const EMPTY_VALUES: ToolFormValues = {
  entry_type: 'tool',
  name: '',
  category: '',
  available_in: '',
  logo_url: '',
  short_description: '',
  website_url: '',
  github_url: '',
  is_premium: false,
};

export function ToolForm({
  editingTool = null,
  categories = [],
  backTo = '/tools',
  onCancel,
  onSubmit,
}: ToolFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState<ToolFormValues>(EMPTY_VALUES);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isGitHubFieldVisible, setIsGitHubFieldVisible] = useState(false);
  const [logoMode, setLogoMode] = useState<'url' | 'upload'>('url');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<ToolFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (editingTool) {
      setValues({
        entry_type: editingTool.entry_type ?? 'tool',
        name: editingTool.name,
        category: editingTool.category?.trim() || getPrimaryTopicLabel(editingTool) || '',
        logo_url: editingTool.logo_url ?? '',
        short_description: editingTool.short_description,
        website_url: editingTool.website_url ?? '',
        github_url: editingTool.github_url ?? '',
        available_in: editingTool.available_in?.join(', ') ?? '',
        is_premium: editingTool.is_premium,
      });
    } else {
      setValues(EMPTY_VALUES);
    }

    setIsAddingCategory(false);
    setIsGitHubFieldVisible(Boolean(editingTool?.github_url));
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
  const isMcp = values.entry_type === 'mcp';

  const handleFieldChange = (field: keyof ToolFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (
      errors[field] ||
      ((field === 'website_url' || field === 'github_url') && errors.website_url)
    ) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
        ...(field === 'website_url' || field === 'github_url' ? { website_url: undefined } : {}),
      }));
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handlePremiumChange = (isPremium: boolean) => {
    setValues((prev) => ({ ...prev, is_premium: isPremium }));
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleEntryTypeChange = (entryType: EntryType) => {
    setValues((prev) => ({
      ...prev,
      entry_type: entryType,
      ...(entryType === 'mcp'
        ? {
            category: '',
            logo_url: '',
            website_url: '',
            github_url: '',
            is_premium: false,
          }
        : {}),
    }));
    setIsAddingCategory(false);
    setIsGitHubFieldVisible(false);
    setLogoMode('url');
    setLogoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setErrors({});
    setSubmitError(null);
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
          className="rounded-lg border border-danger-rule bg-danger-tint px-4 py-3 text-sm text-danger"
        >
          {submitError}
        </div>
      )}

      <div>
        <p className="mb-1.5 text-sm font-medium text-ink">Entry type</p>
        <div className="inline-flex rounded-md border border-divider p-1" role="group" aria-label="Entry type">
          {(['tool', 'mcp'] as const).map((entryType) => (
            <button
              key={entryType}
              type="button"
              aria-pressed={values.entry_type === entryType}
              onClick={() => handleEntryTypeChange(entryType)}
              className={`rounded px-3.5 py-1.5 text-sm font-medium transition-colors ${
                values.entry_type === entryType
                  ? 'bg-accent-tint text-accent'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {entryType === 'tool' ? 'AI Tool' : 'MCP'}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="tool-name" className="block text-sm font-medium text-ink">
            Name <span className="text-accent">*</span>
          </label>
          <span className="text-xs text-ink-subtle tabular-nums">
            {values.name.length} / {MAX_NAME_LENGTH}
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
          placeholder="e.g., ChatGPT, Cursor, Perplexity"
          className={`archive-input mt-1.5 w-full rounded-md px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
            errors.name ? 'border-danger' : ''
          }`}
        />
        {errors.name && (
          <p id="tool-name-error" className="mt-1.5 text-xs text-danger">
            {errors.name}
          </p>
        )}
      </div>

      {!isMcp && (
        <div>
          <label htmlFor="tool-category" className="block text-sm font-medium text-ink">
            Category <span className="text-accent">*</span>
          </label>
          <div className="mt-1.5 flex flex-wrap gap-2">
            <select
              id="tool-category"
              required
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'tool-category-error' : undefined}
              value={isAddingCategory ? '__add_category__' : values.category}
              onChange={(event) => {
                const nextCategory = event.target.value;
                if (nextCategory === '__add_category__') {
                  setIsAddingCategory(true);
                  handleFieldChange('category', '');
                } else {
                  setIsAddingCategory(false);
                  handleFieldChange('category', nextCategory);
                }
              }}
              className={`archive-input min-w-0 flex-1 rounded-md px-3.5 py-2.5 text-sm text-ink focus:outline-none ${
                errors.category ? 'border-danger' : ''
              }`}
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.toLowerCase()} value={category}>
                  {category}
                </option>
              ))}
              <option value="__add_category__">+ Add a new category</option>
            </select>
            {!isAddingCategory && (
              <button
                type="button"
                onClick={() => {
                  setIsAddingCategory(true);
                  handleFieldChange('category', '');
                }}
                className="archive-chip inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-ink"
              >
                <Plus className="h-3.5 w-3.5" />
                Add category
              </button>
            )}
          </div>
          {isAddingCategory && (
            <div className="mt-2">
              <label
                htmlFor="tool-new-category"
                className="block text-sm font-medium text-ink"
              >
                New category name
              </label>
              <input
                id="tool-new-category"
                type="text"
                required
                maxLength={MAX_CATEGORY_LENGTH}
                aria-invalid={Boolean(errors.category)}
                aria-describedby={errors.category ? 'tool-category-error' : undefined}
                value={values.category}
                onChange={(event) => handleFieldChange('category', event.target.value)}
                placeholder="e.g., Video generation"
                className={`archive-input mt-1.5 w-full rounded-md px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
                  errors.category ? 'border-danger' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setIsAddingCategory(false);
                  handleFieldChange('category', '');
                }}
                className="mt-1.5 text-xs font-medium text-accent hover:underline"
              >
                Choose an existing category
              </button>
            </div>
          )}
          {errors.category && (
            <p id="tool-category-error" className="mt-1.5 text-xs text-danger">
              {errors.category}
            </p>
          )}
        </div>
      )}

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="tool-description" className="block text-sm font-medium text-ink">
            Short description <span className="text-accent">*</span>
          </label>
          <span className="text-xs text-ink-subtle tabular-nums">
            {values.short_description.length} / {MAX_DESCRIPTION_LENGTH}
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
          placeholder={
            isMcp
              ? 'Describe what this MCP server does and why it is useful...'
              : "A brief summary of what the tool does and why it's useful..."
          }
          className={`archive-input mt-1.5 w-full rounded-md px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none resize-none ${
            errors.short_description ? 'border-danger' : ''
          }`}
        />
        {errors.short_description && (
          <p id="tool-description-error" className="mt-1.5 text-xs text-danger">
            {errors.short_description}
          </p>
        )}
      </div>

      {isMcp && (
        <div>
          <label htmlFor="mcp-available-in" className="block text-sm font-medium text-ink">
            Available in <span className="text-xs font-normal text-ink-subtle">(optional)</span>
          </label>
          <input
            id="mcp-available-in"
            type="text"
            value={values.available_in}
            onChange={(event) => handleFieldChange('available_in', event.target.value)}
            placeholder="Claude, ChatGPT, VS Code"
            className="archive-input mt-1.5 w-full rounded-md px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-ink-subtle">Separate apps with commas.</p>
        </div>
      )}

      {!isMcp && (
        <div>
          <label htmlFor="tool-website" className="block text-sm font-medium text-ink">
            Website URL <span className="text-xs font-normal text-ink-subtle">(optional)</span>
          </label>
          <div className="relative mt-1.5">
            <Link2
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
            />
            <input
              id="tool-website"
              type="url"
              aria-invalid={Boolean(errors.website_url)}
              aria-describedby={errors.website_url ? 'tool-website-error' : undefined}
              value={values.website_url}
              onChange={(event) => handleFieldChange('website_url', event.target.value)}
              placeholder="https://example.com"
              className={`archive-input w-full rounded-md py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
                errors.website_url ? 'border-danger' : ''
              }`}
            />
          </div>
          {errors.website_url && (
            <p id="tool-website-error" className="mt-1.5 text-xs text-danger">
              {errors.website_url}
            </p>
          )}
          <p className="mt-1.5 text-xs text-ink-subtle">
            Add a website URL or a GitHub repository URL. At least one is required.
          </p>
        </div>
      )}

      {!isMcp && (
        <div>
          <button
            type="button"
            aria-expanded={isGitHubFieldVisible}
            aria-controls="tool-github-field"
            onClick={() => setIsGitHubFieldVisible((visible) => !visible)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <Plus className="h-4 w-4" />
            {isGitHubFieldVisible ? 'Hide repository' : 'Add a repository URL'}
          </button>
          {isGitHubFieldVisible && (
            <div id="tool-github-field" className="mt-2">
              <label htmlFor="tool-github" className="block text-sm font-medium text-ink">
                Repository URL
              </label>
              <div className="relative mt-1.5">
                <Link2
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                />
                <input
                  id="tool-github"
                  type="url"
                  aria-invalid={Boolean(errors.github_url)}
                  aria-describedby={errors.github_url ? 'tool-github-error' : undefined}
                  value={values.github_url}
                  onChange={(event) => handleFieldChange('github_url', event.target.value)}
                  placeholder="https://github.com/owner/repository"
                  className={`archive-input w-full rounded-md py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
                    errors.github_url ? 'border-danger' : ''
                  }`}
                />
              </div>
              {errors.github_url && (
                <p id="tool-github-error" className="mt-1.5 text-xs text-danger">
                  {errors.github_url}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {!isMcp && (
        <label className="flex items-center gap-2.5 text-sm text-ink">
          <input
            type="checkbox"
            checked={values.is_premium}
            onChange={(event) => handlePremiumChange(event.target.checked)}
            className="h-4 w-4 rounded border-divider accent-accent"
          />
          Mark as Pro
        </label>
      )}

      {!isMcp && (
        <div className="rounded-lg border border-divider bg-surface-2/45 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium text-ink">
            Logo <span className="text-xs font-normal text-ink-subtle">(optional)</span>
          </span>

          <div className="inline-flex items-center gap-2 text-xs font-medium">
            <button
              type="button"
              onClick={() => handleModeSwitch('url')}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 transition-colors ${
                logoMode === 'url'
                  ? 'border-accent-border bg-accent-tint text-accent'
                  : 'border-divider bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              Image URL
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('upload')}
              className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 transition-colors ${
                logoMode === 'upload'
                  ? 'border-accent-border bg-accent-tint text-accent'
                  : 'border-divider bg-surface text-ink-muted hover:text-ink'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Upload
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3.5">
          <ToolLogo name={values.name || 'AI'} logoUrl={activePreviewUrl} size="md" />

          <div className="min-w-0 flex-1">
            {logoMode === 'url' ? (
              <div className="relative">
                <Link2
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
                />
                <input
                  id="tool-logo-url"
                  type="url"
                  aria-label="Logo image URL"
                  aria-invalid={Boolean(errors.logo_url)}
                  aria-describedby={errors.logo_url ? 'tool-logo-url-error' : undefined}
                  value={values.logo_url}
                  onChange={(event) => handleFieldChange('logo_url', event.target.value)}
                  placeholder="https://example.com/logo.png"
                  className={`archive-input w-full rounded-md py-2 pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-subtle focus:outline-none ${
                    errors.logo_url ? 'border-danger' : ''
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
                    className="archive-chip inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium text-ink"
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
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-divider pt-5">
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to tools</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="archive-chip rounded-md px-4 py-2 text-sm font-medium text-ink disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 rounded-md bg-accent-fill px-5 py-2 text-sm font-medium text-accent-ink transition-colors hover:bg-accent-fill-hover disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              !editingTool && <Plus className="h-4 w-4" />
            )}
            <span>
              {editingTool ? 'Save changes' : isMcp ? 'Add MCP' : 'Add tool'}
            </span>
          </button>
        </div>
      </div>
    </form>
  );
}
