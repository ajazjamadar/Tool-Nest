export interface ToolEntry {
  id: string;
  name: string;
  logo_url: string | null;
  short_description: string;
  website_url: string;
  github_url: string | null;
  category?: string | null;
  is_premium: boolean;
  created_at: string;
  updated_at: string;
}

export interface ToolFormValues {
  name: string;
  logo_url: string;
  short_description: string;
  website_url: string;
  github_url: string;
  category: string;
  is_premium: boolean;
}

export type ToolFormErrors = Partial<Record<keyof ToolFormValues | 'logo_file', string>>;
