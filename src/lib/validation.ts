import type { ToolEntry, ToolFormErrors, ToolFormValues } from '../types/tool';

export const MAX_NAME_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 300;
export const MAX_LOGO_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_LOGO_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'image/gif',
] as const;

/**
 * Checks whether a string is a valid http:// or https:// URL.
 */
export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.length > 0
    );
  } catch {
    return false;
  }
}

/**
 * Validates the tool form fields and returns a map of field-level error messages.
 */
export function validateToolForm(
  values: ToolFormValues,
  options?: { logoMode?: 'url' | 'upload'; logoFile?: File | null },
): ToolFormErrors {
  const errors: ToolFormErrors = {};
  const trimmedName = values.name.trim();
  const trimmedDescription = values.short_description.trim();
  const trimmedWebsite = values.website_url.trim();
  const trimmedLogoUrl = values.logo_url.trim();

  if (!trimmedName) {
    errors.name = 'Tool name is required.';
  } else if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.name = `Tool name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (!trimmedDescription) {
    errors.short_description = 'Short description is required.';
  } else if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
    errors.short_description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (!trimmedWebsite) {
    errors.website_url = 'Website link is required.';
  } else if (!isValidHttpUrl(trimmedWebsite)) {
    errors.website_url = 'Enter a valid URL starting with http:// or https://.';
  }

  if (options?.logoMode === 'upload') {
    if (options.logoFile) {
      const fileError = validateLogoFile(options.logoFile);
      if (fileError) {
        errors.logo_file = fileError;
      }
    }
  } else if (trimmedLogoUrl && !isValidHttpUrl(trimmedLogoUrl)) {
    errors.logo_url = 'Enter a valid image URL starting with http:// or https://.';
  }

  return errors;
}

/**
 * Validates an uploaded logo file for MIME type and file size.
 */
export function validateLogoFile(file: File): string | null {
  if (!ALLOWED_LOGO_MIME_TYPES.includes(file.type as (typeof ALLOWED_LOGO_MIME_TYPES)[number])) {
    return 'Please upload a PNG, JPG, WebP, GIF, or SVG image.';
  }
  if (file.size > MAX_LOGO_FILE_BYTES) {
    return 'Logo image must be 2 MB or smaller.';
  }
  return null;
}

/**
 * Returns a clean hostname for display (e.g. "cursor.com").
 */
export function getDisplayHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

/**
 * Filters tools case-insensitively by name or short description.
 */
export function filterTools(tools: ToolEntry[], query: string): ToolEntry[] {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return tools;
  }

  return tools.filter(
    (tool) =>
      tool.name.toLowerCase().includes(normalizedQuery) ||
      tool.short_description.toLowerCase().includes(normalizedQuery),
  );
}
