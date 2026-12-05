import type { ToolEntry, ToolFormValues } from '../types/tool';
import { getSupabaseClient } from './supabase';

export const TOOLS_TABLE = 'tools';
export const LOGO_BUCKET = 'tool-logos';

export class SchemaNotInitializedError extends Error {
  constructor() {
    super(
      "Database table 'public.tools' was not found. Run supabase/schema.sql in your Supabase SQL Editor to create the table, access policies, and logo bucket.",
    );
    this.name = 'SchemaNotInitializedError';
  }
}

function isMissingTableError(error: { code?: string; message?: string }): boolean {
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    message.includes("could not find the table 'public.tools'") ||
    message.includes('relation "public.tools" does not exist')
  );
}

function isMissingColumnError(error: { code?: string; message?: string }): boolean {
  const code = error.code ?? '';
  const message = (error.message ?? '').toLowerCase();
  return code === 'PGRST204' || (message.includes('column') && message.includes('schema cache'));
}

function formatSupabaseError(action: string, error: { code?: string; message: string }): Error {
  if (isMissingTableError(error)) {
    return new SchemaNotInitializedError();
  }
  if (isMissingColumnError(error)) {
    return new Error(
      `${action}: The Supabase tools table is missing a required column. Run supabase/schema.sql in your Supabase SQL Editor, then reload the app. If you already ran it, verify the app is connected to that Supabase project and allow the schema cache to refresh.`,
    );
  }
  return new Error(`${action}: ${error.message}`);
}

function requireClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      'Supabase is not configured. Copy .env.example to .env and set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    );
  }
  return client;
}

/**
 * Extracts the storage object path when a logo URL belongs to this app's public bucket.
 */
export function extractStorageObjectPath(logoUrl: string | null): string | null {
  if (!logoUrl) return null;
  const marker = `/storage/v1/object/public/${LOGO_BUCKET}/`;
  const index = logoUrl.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(logoUrl.slice(index + marker.length));
}

async function uploadLogoFile(file: File): Promise<string> {
  const client = requireClient();
  const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png';
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const filePath = `logos/${uniqueId}.${extension}`;

  const { error: uploadError } = await client.storage
    .from(LOGO_BUCKET)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    throw new Error(`Logo upload failed: ${uploadError.message}`);
  }

  const { data } = client.storage.from(LOGO_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

async function removeStorageObjectBestEffort(logoUrl: string | null): Promise<void> {
  const objectPath = extractStorageObjectPath(logoUrl);
  if (!objectPath) return;

  const client = getSupabaseClient();
  if (!client) return;

  try {
    await client.storage.from(LOGO_BUCKET).remove([objectPath]);
  } catch {
    // Cleanup is best-effort so database operations still succeed cleanly.
  }
}

export async function fetchTools(): Promise<ToolEntry[]> {
  const client = requireClient();
  const { data, error } = await client
    .from(TOOLS_TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw formatSupabaseError('Failed to load tools', error);
  }

  return (data ?? []) as ToolEntry[];
}

export async function createTool(
  values: ToolFormValues,
  logoFile?: File | null,
): Promise<ToolEntry> {
  const client = requireClient();

  const isMcp = values.entry_type === 'mcp';
  let resolvedLogoUrl: string | null = isMcp ? null : values.logo_url.trim() || null;
  if (!isMcp && logoFile) {
    resolvedLogoUrl = await uploadLogoFile(logoFile);
  }

  const payload = {
    entry_type: values.entry_type,
    name: values.name.trim(),
    logo_url: resolvedLogoUrl,
    short_description: values.short_description.trim(),
    website_url: isMcp ? null : values.website_url.trim() || null,
    github_url: isMcp ? null : values.github_url.trim() || null,
    category: isMcp ? null : values.category.trim(),
    available_in: isMcp
      ? [...new Set(values.available_in.split(',').map((app) => app.trim()).filter(Boolean))]
      : [],
    is_premium: isMcp ? false : values.is_premium,
  };

  const { data, error } = await client
    .from(TOOLS_TABLE)
    .insert(payload)
    .select()
    .single();

  if (error) {
    if (logoFile) {
      await removeStorageObjectBestEffort(resolvedLogoUrl);
    }
    throw formatSupabaseError(isMcp ? 'Failed to add MCP' : 'Failed to add tool', error);
  }

  return data as ToolEntry;
}

export async function updateTool(
  id: string,
  values: ToolFormValues,
  options?: { logoFile?: File | null; previousLogoUrl?: string | null },
): Promise<ToolEntry> {
  const client = requireClient();
  const isMcp = values.entry_type === 'mcp';
  const logoFile = options?.logoFile ?? null;
  const previousLogoUrl = options?.previousLogoUrl ?? null;

  let resolvedLogoUrl: string | null = isMcp ? null : values.logo_url.trim() || null;
  if (!isMcp && logoFile) {
    resolvedLogoUrl = await uploadLogoFile(logoFile);
  }

  const payload = {
    entry_type: values.entry_type,
    name: values.name.trim(),
    logo_url: resolvedLogoUrl,
    short_description: values.short_description.trim(),
    website_url: isMcp ? null : values.website_url.trim() || null,
    github_url: isMcp ? null : values.github_url.trim() || null,
    category: isMcp ? null : values.category.trim(),
    available_in: isMcp
      ? [...new Set(values.available_in.split(',').map((app) => app.trim()).filter(Boolean))]
      : [],
    is_premium: isMcp ? false : values.is_premium,
  };

  const { data, error } = await client
    .from(TOOLS_TABLE)
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    if (logoFile) {
      await removeStorageObjectBestEffort(resolvedLogoUrl);
    }
    throw formatSupabaseError(isMcp ? 'Failed to update MCP' : 'Failed to update tool', error);
  }

  if (previousLogoUrl && previousLogoUrl !== resolvedLogoUrl) {
    await removeStorageObjectBestEffort(previousLogoUrl);
  }

  return data as ToolEntry;
}

export async function deleteTool(tool: ToolEntry): Promise<void> {
  const client = requireClient();
  const { error } = await client.from(TOOLS_TABLE).delete().eq('id', tool.id);

  if (error) {
    throw formatSupabaseError(
      tool.entry_type === 'mcp' ? 'Failed to delete MCP' : 'Failed to delete tool',
      error,
    );
  }

  await removeStorageObjectBestEffort(tool.logo_url);
}
