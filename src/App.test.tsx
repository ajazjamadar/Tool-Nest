import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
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
    github_url: null,
    is_premium: false,
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-02-01T10:00:00Z',
  },
  {
    id: 'tool-2',
    name: 'Cursor',
    logo_url: 'https://cursor.com/favicon.ico',
    short_description: 'AI-first code editor for faster software development.',
    website_url: 'https://cursor.com',
    github_url: 'https://github.com/example/cursor',
    is_premium: true,
    created_at: '2026-02-02T10:00:00Z',
    updated_at: '2026-02-02T10:00:00Z',
  },
];

function renderApp(initialEntries: string[] = ['/tools']) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <App />
    </MemoryRouter>,
  );
}

describe('ToolNest Curated Archive App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('defaults to dark mode and toggles cleanly between dark and light modes', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue(INITIAL_TOOLS);

    renderApp(['/']);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    const toLightBtn = screen.getByRole('button', { name: /Switch to light mode/i });
    await user.click(toLightBtn);

    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem('toolnest-theme')).toBe('light');

    const toDarkBtn = screen.getByRole('button', { name: /Switch to dark mode/i });
    await user.click(toDarkBtn);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('toolnest-theme')).toBe('dark');
  });

  it('renders the Home hero without a tool library preview and navigates to Tools and About', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue(INITIAL_TOOLS);

    renderApp(['/']);

    expect(
      await screen.findByRole('heading', {
        name: /Your AI tools, all in one place/i,
      }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('banner')).queryByRole('link', { name: /Add a tool/i }),
    ).not.toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: /Tool library/i })).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Search your tools/i)).not.toBeInTheDocument();
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('heading', { name: /About ToolNest/i })).toBeInTheDocument();
    expect(within(footer).getByText(/A simple place to save, organize, and revisit/i)).toBeInTheDocument();
    expect(within(footer).queryByText(/Personal AI Tools Library/i)).not.toBeInTheDocument();
    expect(within(footer).getByRole('navigation', { name: /Footer explore links/i })).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: /About the developer/i })).toHaveAttribute(
      'href',
      '/about#about-developer-heading',
    );

    const nav = screen.getByRole('navigation', { name: /Primary/i });
    const homeLink = within(nav).getByRole('link', { name: /^Home$/i });
    const toolsLink = within(nav).getByRole('link', { name: /^Tools$/i });
    const aboutLink = within(nav).getByRole('link', { name: /^About$/i });

    expect(homeLink).toHaveAttribute('aria-current', 'page');

    await user.click(toolsLink);
    expect(
      await screen.findByRole('heading', { name: /Your AI tools, all in one place/i }),
    ).toBeInTheDocument();
    expect(toolsLink).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();

    const categorySelect = screen.getByLabelText(/Filter by category/i);
    await user.selectOptions(categorySelect, 'coding');
    expect(screen.queryByText('Perplexity')).not.toBeInTheDocument();
    expect(screen.getByText('Cursor')).toBeInTheDocument();

    await user.selectOptions(categorySelect, 'all');
    expect(screen.getByText('Perplexity')).toBeInTheDocument();

    await user.click(aboutLink);
    expect(
      await screen.findByRole('heading', { name: /About ToolNest/i, level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Md Ejazuddin Jamadar/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument();
    expect(aboutLink).toHaveAttribute('aria-current', 'page');

    const portrait = screen.getByRole('img', { name: /Md Ejazuddin Jamadar/i });
    expect(portrait).toHaveAttribute('src', '/images/ejazuddin.jpg');

    const portfolioLink = screen.getByRole('link', { name: /Portfolio/i });
    expect(portfolioLink).toHaveAttribute('href', 'https://portfolioejazuddin.vercel.app/');
    expect(portfolioLink).toHaveAttribute('target', '_blank');
    expect(portfolioLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows loading state and then renders tool cards with safe external links on /tools', async () => {
    let resolveFetch!: (tools: ToolEntry[]) => void;
    mockFetchTools.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );

    renderApp(['/tools']);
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

    expect(screen.getByText('Pro')).toBeInTheDocument();
    const githubLink = screen.getByRole('link', {
      name: /Open Cursor GitHub repository in a new tab/i,
    });
    expect(githubLink).toHaveAttribute('href', 'https://github.com/example/cursor');
    expect(githubLink).toHaveAttribute('target', '_blank');
    expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('shows only tools with repository URLs in the Repositories view', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue(INITIAL_TOOLS);

    renderApp(['/tools']);
    await screen.findByText('Perplexity');

    await user.click(screen.getByRole('button', { name: 'Repositories (1)' }));
    expect(screen.getByText('Cursor')).toBeInTheDocument();
    expect(screen.queryByText('Perplexity')).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Open Cursor GitHub repository in a new tab/i }),
    ).toHaveAttribute('href', 'https://github.com/example/cursor');

    await user.click(screen.getByRole('button', { name: 'AI Tools (2)' }));
    expect(screen.getByText('Perplexity')).toBeInTheDocument();
  });

  it('shows error state when loading fails and allows retry', async () => {
    const user = userEvent.setup();
    mockFetchTools
      .mockRejectedValueOnce(new Error('Database connection failed'))
      .mockResolvedValueOnce(INITIAL_TOOLS);

    renderApp(['/tools']);

    expect(await screen.findByText('Unable to load tools')).toBeInTheDocument();
    expect(screen.getByText('Database connection failed')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Try again/i }));
    expect(await screen.findByText('Perplexity')).toBeInTheDocument();
  });

  it('shows database setup instructions and disables Add a tool when tools table is missing', async () => {
    const user = userEvent.setup();
    mockFetchTools
      .mockRejectedValueOnce(new SchemaNotInitializedError())
      .mockResolvedValueOnce(INITIAL_TOOLS);

    renderApp(['/tools']);

    expect(await screen.findByText('Initialize your Supabase database')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Add a tool/i })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Retry connection/i }));
    expect(await screen.findByText('Perplexity')).toBeInTheDocument();
    expect(
      within(screen.getByRole('banner')).getByRole('link', { name: /Add a tool/i }),
    ).toBeInTheDocument();
  });

  it('filters by name or description and shows empty state when no match exists', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue(INITIAL_TOOLS);

    renderApp(['/tools']);
    await screen.findByText('Perplexity');

    const searchInput = screen.getByPlaceholderText(/Search tools by name or description/i);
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

  it('navigates to /add, validates fields, and adds a new tool with confirmation notice', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue([]);
    mockCreateTool.mockResolvedValue({
      id: 'tool-3',
      entry_type: 'tool',
      name: 'Runway',
      logo_url: null,
      short_description: 'Generative video creation suite.',
      website_url: null,
      github_url: 'https://github.com/runwayml/runway',
      category: 'Video Generation',
      available_in: [],
      is_premium: true,
      created_at: '2026-02-03T10:00:00Z',
      updated_at: '2026-02-03T10:00:00Z',
    });

    renderApp(['/tools']);
    expect(await screen.findByText('Your ToolNest catalog is empty')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: /Add your first tool/i }));
    expect(
      await screen.findByRole('heading', { name: /Add an AI tool or MCP/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Add tool$/i }));
    expect(screen.getByText('Name is required.')).toBeInTheDocument();
    expect(screen.getByText('Short description is required.')).toBeInTheDocument();
    expect(
      screen.getByText('Add a website URL or a GitHub repository URL.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Choose or add a category.')).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Name/i), 'Runway');
    expect(screen.getByRole('button', { name: /Add category/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Coding' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Add category/i }));
    expect(screen.getByLabelText(/^Category/)).toBeInTheDocument();
    await user.type(screen.getByLabelText('New category name'), 'Video Generation');
    await user.type(
      screen.getByLabelText(/Short description/i),
      'Generative video creation suite.',
    );
    await user.click(screen.getByRole('button', { name: /Add a repository URL/i }));
    await user.type(screen.getByLabelText(/^Repository URL$/i), 'https://github.com/runwayml/runway');
    await user.click(screen.getByLabelText(/Mark as Pro/i));

    await user.click(screen.getByRole('button', { name: /^Add tool$/i }));

    await waitFor(() => {
      expect(mockCreateTool).toHaveBeenCalledWith(
        {
          entry_type: 'tool',
          name: 'Runway',
          short_description: 'Generative video creation suite.',
          website_url: '',
          logo_url: '',
          github_url: 'https://github.com/runwayml/runway',
          category: 'Video Generation',
          available_in: '',
          is_premium: true,
        },
        null,
      );
    });

    expect(await screen.findByText('Runway')).toBeInTheDocument();
    expect(screen.getByText('Video Generation')).toBeInTheDocument();
    expect(screen.getByText('Pro')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Open Runway repository in a new tab/i }),
    ).toHaveAttribute('href', 'https://github.com/runwayml/runway');
    expect(
      screen.getByRole('link', { name: /Open Runway GitHub repository in a new tab/i }),
    ).toHaveAttribute('href', 'https://github.com/runwayml/runway');
    expect(screen.getByRole('status')).toHaveTextContent('Added "Runway" to your library.');
  });

  it('adds MCPs without links and shows them only in the MCP directory', async () => {
    const user = userEvent.setup();
    const filesystemMcp: ToolEntry = {
      id: 'mcp-1',
      entry_type: 'mcp',
      name: 'Filesystem MCP',
      logo_url: null,
      short_description: 'Read and write files in approved directories.',
      website_url: null,
      github_url: null,
      category: null,
      available_in: ['Claude', 'ChatGPT'],
      is_premium: false,
      created_at: '2026-02-04T10:00:00Z',
      updated_at: '2026-02-04T10:00:00Z',
    };

    mockFetchTools.mockResolvedValue(INITIAL_TOOLS);
    mockCreateTool.mockResolvedValue(filesystemMcp);
    renderApp(['/add']);

    await screen.findByRole('heading', { name: /Add an AI tool or MCP/i });
    await user.click(screen.getByRole('button', { name: 'MCP' }));

    expect(screen.queryByLabelText(/Website link/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Category/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/^Repository URL$/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Mark as Pro/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Logo image URL/i)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Available in/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Name/i), 'Filesystem MCP');
    await user.type(
      screen.getByLabelText(/Short description/i),
      'Read and write files in approved directories.',
    );
    await user.type(screen.getByLabelText(/Available in/i), 'Claude, ChatGPT');
    await user.click(screen.getByRole('button', { name: 'Add MCP' }));

    await waitFor(() => {
      expect(mockCreateTool).toHaveBeenCalledWith(
        {
          entry_type: 'mcp',
          name: 'Filesystem MCP',
          logo_url: '',
          short_description: 'Read and write files in approved directories.',
          website_url: '',
          github_url: '',
          category: '',
          available_in: 'Claude, ChatGPT',
          is_premium: false,
        },
        null,
      );
    });

    await screen.findByText('Perplexity');
    await user.click(screen.getByRole('button', { name: /MCPs \(1\)/i }));
    expect(screen.getByText('Filesystem MCP')).toBeInTheDocument();
    expect(screen.queryByText('Perplexity')).not.toBeInTheDocument();
    expect(screen.getByText('Claude')).toBeInTheDocument();
    expect(screen.getByText('ChatGPT')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Added MCP "Filesystem MCP" to your library.');
    expect(
      screen.queryByRole('link', { name: /Open Filesystem MCP website/i }),
    ).not.toBeInTheDocument();
  });

  it('navigates to /tools/:id/edit to update a tool and deletes via confirmation dialog', async () => {
    const user = userEvent.setup();
    mockFetchTools.mockResolvedValue([INITIAL_TOOLS[0]]);
    mockUpdateTool.mockResolvedValue({
      ...INITIAL_TOOLS[0],
      name: 'Perplexity Pro',
    });
    mockDeleteTool.mockResolvedValue(undefined);

    renderApp(['/tools']);
    await screen.findByText('Perplexity');

    await user.click(screen.getByRole('link', { name: /Edit Perplexity/i }));
    expect(await screen.findByRole('heading', { name: /Edit Perplexity/i })).toBeInTheDocument();

    const nameInput = screen.getByLabelText(/Name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Perplexity Pro');
    await user.click(screen.getByRole('button', { name: /Save changes/i }));

    expect(await screen.findByText('Perplexity Pro')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Updated "Perplexity Pro".');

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
