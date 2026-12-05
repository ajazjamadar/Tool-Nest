import type { ToolEntry, ToolFormErrors, ToolFormValues } from '../types/tool';

export const MAX_NAME_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 300;
export const MAX_CATEGORY_LENGTH = 50;
export const MAX_LOGO_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_LOGO_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
  'image/gif',
] as const;

export type SortOption = 'newest' | 'alphabetical';

export interface TopicDefinition {
  id: string;
  label: string;
  pattern: RegExp;
}

export interface TopicCount {
  id: string;
  label: string;
  count: number;
}

const TOPIC_DEFINITIONS: readonly TopicDefinition[] = [
  {
    id: 'coding',
    label: 'Coding',
    pattern: /\b(code|coding|developer|developers|ide|programming|software|terminal|sql|api|debug|editor)\b/i,
  },
  {
    id: 'research',
    label: 'Research',
    pattern: /\b(search|research|citation|citations|answer|answers|knowledge|paper|papers|reading)\b/i,
  },
  {
    id: 'writing',
    label: 'Writing',
    pattern: /\b(write|writing|copywriting|notes|document|documents|summarize|summary|grammar|blog|email)\b/i,
  },
  {
    id: 'visual',
    label: 'Image & Video',
    pattern: /\b(image|images|video|videos|design|photo|photos|illustration|visual|3d|animation|generative)\b/i,
  },
  {
    id: 'audio',
    label: 'Audio & Voice',
    pattern: /\b(audio|voice|speech|music|podcast|transcribe|transcription|sound)\b/i,
  },
  {
    id: 'productivity',
    label: 'Productivity',
    pattern: /\b(workflow|workflows|agent|agents|automation|automate|assistant|meeting|calendar|task|productivity)\b/i,
  },
];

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
 * Checks whether a URL points to a GitHub repository.
 */
export function isValidGitHubRepositoryUrl(value: string): boolean {
  if (!isValidHttpUrl(value)) {
    return false;
  }

  const parsed = new URL(value.trim());
  const pathSegments = parsed.pathname.split('/').filter(Boolean);
  return parsed.hostname.toLowerCase() === 'github.com' && pathSegments.length >= 2;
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
  const trimmedGitHubUrl = values.github_url.trim();
  const trimmedLogoUrl = values.logo_url.trim();
  const trimmedCategory = values.category.trim();
  const isMcp = values.entry_type === 'mcp';

  if (!trimmedName) {
    errors.name = 'Name is required.';
  } else if (trimmedName.length > MAX_NAME_LENGTH) {
    errors.name = `Tool name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (!trimmedDescription) {
    errors.short_description = 'Short description is required.';
  } else if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
    errors.short_description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (!isMcp) {
    if (!trimmedCategory) {
      errors.category = 'Choose or add a category.';
    } else if (trimmedCategory.length > MAX_CATEGORY_LENGTH) {
      errors.category = `Category must be ${MAX_CATEGORY_LENGTH} characters or fewer.`;
    }

    if (!trimmedWebsite && !trimmedGitHubUrl) {
      errors.website_url = 'Add a website URL or a GitHub repository URL.';
    } else if (trimmedWebsite && !isValidHttpUrl(trimmedWebsite)) {
      errors.website_url = 'Enter a valid URL starting with http:// or https://.';
    }

    if (trimmedGitHubUrl && !isValidGitHubRepositoryUrl(trimmedGitHubUrl)) {
      errors.github_url = 'Enter a valid GitHub repository URL, such as https://github.com/owner/repo.';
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
 * Returns the selected category ID, or inferred topic IDs for legacy entries.
 */
export function getToolTopicIds(tool: ToolEntry): string[] {
  if (tool.entry_type === 'mcp') {
    return [];
  }

  if (tool.category?.trim()) {
    return [getTopicIdForLabel(tool.category)];
  }

  const haystack = `${tool.name} ${tool.short_description}`;
  return TOPIC_DEFINITIONS.filter((topic) => topic.pattern.test(haystack)).map((t) => t.id);
}

function getTopicIdForLabel(label: string): string {
  const normalizedLabel = label.trim().toLowerCase();
  const predefinedTopic = TOPIC_DEFINITIONS.find(
    (topic) => topic.label.toLocaleLowerCase() === normalizedLabel,
  );
  return predefinedTopic?.id ?? `custom:${normalizedLabel}`;
}

/**
 * Returns a tool's selected category, or its primary inferred topic for legacy entries.
 */
export function getPrimaryTopicLabel(tool: ToolEntry): string | null {
  if (tool.entry_type === 'mcp') {
    return null;
  }

  if (tool.category?.trim()) {
    return tool.category.trim();
  }

  const haystack = `${tool.name} ${tool.short_description}`;
  const match = TOPIC_DEFINITIONS.find((topic) => topic.pattern.test(haystack));
  return match ? match.label : null;
}

/**
 * Builds browsing category options strictly from categories present in the loaded catalog.
 */
export function getAvailableTopics(tools: ToolEntry[]): TopicCount[] {
  const counts = new Map<string, number>();
  const labels = new Map<string, string>();

  for (const tool of tools) {
    const topicIds = getToolTopicIds(tool);
    for (const topicId of topicIds) {
      counts.set(topicId, (counts.get(topicId) ?? 0) + 1);
      labels.set(topicId, getPrimaryTopicLabel(tool) ?? topicId);
    }
  }

  const predefinedTopics = TOPIC_DEFINITIONS.filter((topic) => counts.has(topic.id)).map(
    (topic) => ({
      id: topic.id,
      label: topic.label,
      count: counts.get(topic.id) ?? 0,
    }),
  );
  const customTopics = [...counts.entries()]
    .filter(([id]) => id.startsWith('custom:'))
    .map(([id, count]) => ({ id, label: labels.get(id) ?? id.slice('custom:'.length), count }))
    .sort((a, b) => a.label.localeCompare(b.label));

  return [...predefinedTopics, ...customTopics];
}

export function getCategoryOptions(tools: ToolEntry[]): string[] {
  const customCategories = getAvailableTopics(tools)
    .filter((topic) => topic.id.startsWith('custom:'))
    .map((topic) => topic.label);

  return [...TOPIC_DEFINITIONS.map((topic) => topic.label), ...customCategories];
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

/**
 * Filters and sorts tools by search query, active topic chip, and sort option.
 */
export function browseTools(
  tools: ToolEntry[],
  options: { query: string; topicId: string; sort: SortOption },
): ToolEntry[] {
  const searched = filterTools(tools, options.query);
  const filtered =
    options.topicId === 'all'
      ? searched
      : searched.filter((tool) => getToolTopicIds(tool).includes(options.topicId));

  if (options.sort === 'alphabetical') {
    return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }

  return filtered;
}
