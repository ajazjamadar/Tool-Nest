import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ToolEntry } from './types/tool';

vi.mock('./lib/supabase', () => ({
  isSupabaseConfigured: true,
  getSupabaseClient: vi.fn(),
}));

const mockFetchTools = vi.fn<() => Promise<ToolEntry[]>>();
const mockCreateTool = vi.fn();
const mockUpdateTool = vi.fn();
const mockDeleteTool = vi.fn();

vi.mock('./lib/toolsApi', () => ({
  SchemaNotInitializedError: class SchemaNotInitializedError extends Error {
    constructor() {
      super(
        "Database table 'public.tools' was not found. Run supabase/schema.sql in your Supabase SQL Editor to create the table, access policies, and logo bucket.",
      );
      this.name = 'SchemaNotInitializedError';
    }
  },
  fetchTools: () => mockFetchTools(),
  createTool: (...args: unknown[]) => mockCreateTool(...args),
  updateTool: (...args: unknown[]) => mockUpdateTool(...args),
  deleteTool: (...args: unknown[]) => mockDeleteTool(...args),
}));

import { App } from './App';
import { SchemaNotInitializedError } from './lib/toolsApi';

const INITIAL_TOOLS: ToolEntry[] = [
  {
    id: 'tool-1',
    name: 'Perplexity',
    logo_url: null,
    short_description: 'Conversational AI search engine with real-time citations.',
    website_url: 'https://www.perplexity.ai',
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-02-01T10:00:00Z',
  },
  {
    id: 'tool-2',
    name: 'Cursor',
    logo_url: 'https://cursor.com/favicon.ico',
    short_description: 'AI-first code editor for faster software development.',
    website_url: 'https://cursor.com',
    created_at: '2026-02-02T10:00:00Z',
    updated_at: '2026-02-02T10:00:00Z',
  },
];

describe('ToolNest App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading state and then renders tool cards with safe external links', async () => {
    let resolveFetch!: (tools: ToolEntry[]) => void;
    mockFetchTools.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );

    render(<App />);
    expect(screen.getByLabelText('Loading tools')).toBeInTheDocument();

    resolveFetch(INITIAL_TOOLS);

    expect(await screen.findByText('Perplexity')).toBeInTheDocument();
    expect(screen.getByText('Cursor')).toBeInTheDocument();

    const perplexityLink = screen.getByRole('link', {
      name: /Open Perplexity website in a new tab/i,
    });
    expect(perplexityLink).toHaveAttribute('href', 'https://www.perplexity.ai');
    expect(perplexityLink).toHaveAttribute('target', '_blank');
    expect(perplexityLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows error state when loading fails and allows retry', async () => {
    const user = userEvent.setup();
    mockFetchTools
      .mockRejectedValueOnce(new Error('Database connection failed'))
      .mockResolvedValueOnce(INITIAL_TOOLS);

    render(<App />);

    expect(await screen.findByText('Unable to load tools')).toBeInTheDocument();
    expect(screen.getByText('Database connection failed')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Try again/i }));
    expect(await screen.findByText('Perplexity')).toBeInTheDocument();
  });

  it('shows database setup instructions and disables Add tool when tools table is missing', async () => {
    const user = userEvent.setup();
    mockFetchTools
      .mockRejectedValueOnce(new SchemaNotInitializedError())
      .mockResolvedValueOnce(INITIAL_TOOLS);

    render(<App />);

    expect(await screen.findByText('Initialize your Supabase database')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add a tool/i })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Retry connection/i }));
    expect(await screen.findByText('Perplexity')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add a tool/i })).toBeEnabled();
  });

  it('renders accessible navigation and the Tools and About sections', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue(INITIAL_TOOLS);

    render(<App />);
    await screen.findByText('Perplexity');

    const nav = screen.getByRole('navigation', { name: /Primary/i });
    const toolsLink = within(nav).getByRole('link', { name: /^Tools$/i });
    const aboutLink = within(nav).getByRole('link', { name: /^About$/i });

    expect(toolsLink).toHaveAttribute('href', '#tools');
    expect(toolsLink).toHaveAttribute('aria-current', 'location');
    expect(aboutLink).toHaveAttribute('href', '#about');

    expect(
      screen.getByRole('heading', { name: /A quiet index of useful AI tools/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /About ToolNest/i })).toBeInTheDocument();

    // Category filter pills inferred from loaded tools
    const filterGroup = screen.getByRole('group', { name: /Browse by category/i });
    const codingPill = within(filterGroup).getByRole('button', { name: /Coding \(1\)/i });
    await user.click(codingPill);
    expect(screen.queryByText('Perplexity')).not.toBeInTheDocument();
    expect(screen.getByText('Cursor')).toBeInTheDocument();

    await user.click(within(filterGroup).getByRole('button', { name: /All \(2\)/i }));
    expect(screen.getByText('Perplexity')).toBeInTheDocument();

    await user.click(aboutLink);
    expect(aboutLink).toHaveAttribute('aria-current', 'location');
  });

  it('filters by name or description and shows empty state when no match exists', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue(INITIAL_TOOLS);

    render(<App />);
    await screen.findByText('Perplexity');

    const searchInput = screen.getByPlaceholderText(/Search by name or description/i);
    await user.type(searchInput, 'code editor');

    expect(screen.queryByText('Perplexity')).not.toBeInTheDocument();
    expect(screen.getByText('Cursor')).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'zzz-nonexistent');

    expect(screen.getByText('No matching AI tools')).toBeInTheDocument();
    await user.click(screen.getByText('Clear search'));

    expect(screen.getByText('Perplexity')).toBeInTheDocument();
    expect(screen.getByText('Cursor')).toBeInTheDocument();
  });

  it('validates and adds a new tool', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue([]);
    mockCreateTool.mockResolvedValue({
      id: 'tool-3',
      name: 'Runway',
      logo_url: null,
      short_description: 'Generative video creation suite.',
      website_url: 'https://runwayml.com',
      created_at: '2026-02-03T10:00:00Z',
      updated_at: '2026-02-03T10:00:00Z',
    });

    render(<App />);
    expect(await screen.findByText('Your ToolNest catalog is empty')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Add your first tool/i }));
    const dialog = screen.getByRole('dialog');

    // Submit empty form to trigger validation errors
    await user.click(within(dialog).getByRole('button', { name: /^Add tool$/i }));
    expect(within(dialog).getByText('Tool name is required.')).toBeInTheDocument();
    expect(within(dialog).getByText('Short description is required.')).toBeInTheDocument();
    expect(within(dialog).getByText('Website link is required.')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText(/Name/i), 'Runway');
    await user.type(
      within(dialog).getByLabelText(/Short description/i),
      'Generative video creation suite.',
    );
    await user.type(within(dialog).getByLabelText(/Website link/i), 'https://runwayml.com');

    await user.click(within(dialog).getByRole('button', { name: /^Add tool$/i }));

    await waitFor(() => {
      expect(mockCreateTool).toHaveBeenCalledWith(
        {
          name: 'Runway',
          short_description: 'Generative video creation suite.',
          website_url: 'https://runwayml.com',
          logo_url: '',
        },
        null,
      );
    });

    expect(await screen.findByText('Runway')).toBeInTheDocument();
  });

  it('edits and deletes an existing tool', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue([INITIAL_TOOLS[0]]);
    mockUpdateTool.mockResolvedValue({
      ...INITIAL_TOOLS[0],
      name: 'Perplexity Pro',
    });
    mockDeleteTool.mockResolvedValue(undefined);

    render(<App />);
    await screen.findByText('Perplexity');

    // Edit
    await user.click(screen.getByRole('button', { name: /Edit Perplexity/i }));
    const editDialog = screen.getByRole('dialog');
    const nameInput = within(editDialog).getByLabelText(/Name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Perplexity Pro');
    await user.click(within(editDialog).getByRole('button', { name: /Save changes/i }));

    expect(await screen.findByText('Perplexity Pro')).toBeInTheDocument();

    // Delete
    await user.click(screen.getByRole('button', { name: /Delete Perplexity Pro/i }));
    const deleteDialog = screen.getByRole('dialog');
    expect(within(deleteDialog).getByText(/Delete “Perplexity Pro”\?/i)).toBeInTheDocument();

    await user.click(within(deleteDialog).getByRole('button', { name: /Delete tool/i }));
    await waitFor(() => {
      expect(screen.queryByText('Perplexity Pro')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Your ToolNest catalog is empty')).toBeInTheDocument();
  });
});
