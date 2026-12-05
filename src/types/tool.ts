export interface ToolEntry {
  id: string;
  name: string;
  logo_url: string | null;
  short_description: string;
  website_url: string;
  created_at: string;
  updated_at: string;
}

export interface ToolFormValues {
  name: string;
  logo_url: string;
  short_description: string;
  website_url: string;
}

export type ToolFormErrors = Partial<Record<keyof ToolFormValues | 'logo_file', string>>;
