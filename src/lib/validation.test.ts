import { describe, expect, it } from 'vitest';
import {
  browseTools,
  filterTools,
  getAvailableTopics,
  getCategoryOptions,
  getDisplayHostname,
  getPrimaryTopicLabel,
  getToolTopicIds,
  isValidGitHubRepositoryUrl,
  isValidHttpUrl,
  MAX_LOGO_FILE_BYTES,
  validateLogoFile,
  validateToolForm,
} from './validation';
import type { ToolEntry } from '../types/tool';

describe('isValidHttpUrl', () => {
  it('accepts valid http and https URLs', () => {
    expect(isValidHttpUrl('https://cursor.com')).toBe(true);
    expect(isValidHttpUrl('http://localhost:3000/tools')).toBe(true);
    expect(isValidHttpUrl('https://sub.domain.ai/path?q=1')).toBe(true);
  });

  it('rejects non-http schemes, empty strings, and malformed URLs', () => {
    expect(isValidHttpUrl('')).toBe(false);
    expect(isValidHttpUrl('cursor.com')).toBe(false);
    expect(isValidHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isValidHttpUrl('ftp://files.example.com')).toBe(false);
    expect(isValidHttpUrl('https://example .com')).toBe(false);
  });
});

describe('isValidGitHubRepositoryUrl', () => {
  it('accepts repository URLs and rejects non-repository or non-GitHub URLs', () => {
    expect(isValidGitHubRepositoryUrl('https://github.com/owner/repo')).toBe(true);
    expect(isValidGitHubRepositoryUrl('https://github.com/owner/repo/tree/main')).toBe(true);
    expect(isValidGitHubRepositoryUrl('https://example.com/owner/repo')).toBe(false);
    expect(isValidGitHubRepositoryUrl('https://github.com/owner')).toBe(false);
    expect(isValidGitHubRepositoryUrl('')).toBe(false);
  });
});

describe('validateToolForm', () => {
  it('requires name, short_description, and at least one valid URL', () => {
    const errors = validateToolForm({
      entry_type: 'tool',
      name: '   ',
      short_description: '',
      website_url: 'not-a-url',
      logo_url: '',
      github_url: '',
      category: '',
      available_in: '',
      is_premium: false,
    });

    expect(errors.name).toBeDefined();
    expect(errors.short_description).toBeDefined();
    expect(errors.website_url).toBe('Enter a valid URL starting with http:// or https://.');
    expect(errors.logo_url).toBeUndefined();
  });

  it('requires a website or GitHub repository URL for AI tools', () => {
    const errors = validateToolForm({
      entry_type: 'tool',
      name: 'Tool',
      short_description: 'An AI tool.',
      website_url: '',
      logo_url: '',
      github_url: '',
      category: 'Coding',
      available_in: '',
      is_premium: false,
    });

    expect(errors.website_url).toBe('Add a website URL or a GitHub repository URL.');
  });

  it('validates optional logo_url when provided in url mode', () => {
    const errors = validateToolForm(
      {
        entry_type: 'tool',
        name: 'Perplexity',
        short_description: 'AI-powered answer engine.',
        website_url: 'https://www.perplexity.ai',
        logo_url: 'invalid-logo-url',
        github_url: '',
        category: 'Research',
        available_in: '',
        is_premium: false,
      },
      { logoMode: 'url' },
    );

    expect(errors.logo_url).toBeDefined();
  });

  it('passes when required fields are valid and logo is omitted', () => {
    const errors = validateToolForm({
      entry_type: 'tool',
      name: 'Perplexity',
      short_description: 'AI-powered answer engine with citations.',
      website_url: 'https://www.perplexity.ai',
      logo_url: '',
      github_url: '',
      category: 'Research',
      available_in: '',
      is_premium: false,
    });

    expect(errors).toEqual({});
  });

  it('accepts a GitHub repository URL without a website URL', () => {
    const errors = validateToolForm({
      entry_type: 'tool',
      name: 'Tool',
      short_description: 'An AI tool.',
      website_url: '',
      logo_url: '',
      github_url: 'https://github.com/owner/repo',
      category: 'Coding',
      available_in: '',
      is_premium: false,
    });

    expect(errors).toEqual({});
  });

  it('validates an optional GitHub repository URL', () => {
    const errors = validateToolForm({
      entry_type: 'tool',
      name: 'Tool',
      short_description: 'An AI tool.',
      website_url: 'https://example.com',
      logo_url: '',
      github_url: 'https://github.com/owner',
      category: 'Coding',
      available_in: '',
      is_premium: false,
    });

    expect(errors.github_url).toBeDefined();
  });

  it('does not require website or category for MCP entries', () => {
    const errors = validateToolForm({
      entry_type: 'mcp',
      name: 'Filesystem MCP',
      short_description: 'Read and write local files.',
      website_url: '',
      logo_url: '',
      github_url: '',
      category: '',
      available_in: 'Claude, ChatGPT',
      is_premium: false,
    });

    expect(errors).toEqual({});
  });
});

describe('validateLogoFile', () => {
  it('rejects unsupported file types and oversized files', () => {
    const badType = new File(['hello'], 'script.txt', { type: 'text/plain' });
    expect(validateLogoFile(badType)).toBeTruthy();

    const oversized = new File([new Uint8Array(MAX_LOGO_FILE_BYTES + 1)], 'big.png', {
      type: 'image/png',
    });
    expect(validateLogoFile(oversized)).toBeTruthy();

    const valid = new File(['png-bytes'], 'logo.png', { type: 'image/png' });
    expect(validateLogoFile(valid)).toBeNull();
  });
});

describe('filterTools & getDisplayHostname', () => {
  const sampleTools: ToolEntry[] = [
    {
      id: '1',
      name: 'Cursor',
      logo_url: null,
      short_description: 'AI code editor built for pair programming.',
      website_url: 'https://www.cursor.com',
      github_url: null,
      is_premium: false,
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    },
    {
      id: '2',
      name: 'Midjourney',
      logo_url: 'https://example.com/mj.png',
      short_description: 'Text-to-image generation lab.',
      website_url: 'https://midjourney.com',
      github_url: null,
      is_premium: false,
      created_at: '2026-01-02T00:00:00Z',
      updated_at: '2026-01-02T00:00:00Z',
    },
  ];

  it('filters by name and description case-insensitively', () => {
    expect(filterTools(sampleTools, 'cursor')).toHaveLength(1);
    expect(filterTools(sampleTools, 'IMAGE GENERATION')).toHaveLength(1);
    expect(filterTools(sampleTools, 'nonexistent')).toHaveLength(0);
    expect(filterTools(sampleTools, '   ')).toHaveLength(2);
  });

  it('strips www. from hostnames', () => {
    expect(getDisplayHostname('https://www.cursor.com/pricing')).toBe('cursor.com');
  });

  it('infers browsing topics and sorts tools alphabetically when requested', () => {
    expect(getPrimaryTopicLabel(sampleTools[0])).toBe('Coding');
    expect(getPrimaryTopicLabel(sampleTools[1])).toBe('Image & Video');

    const topics = getAvailableTopics(sampleTools);
    expect(topics).toEqual([
      { id: 'coding', label: 'Coding', count: 1 },
      { id: 'visual', label: 'Image & Video', count: 1 },
    ]);

    expect(browseTools(sampleTools, { query: '', topicId: 'coding', sort: 'newest' })).toEqual([
      sampleTools[0],
    ]);

    const sortedAlpha = browseTools([...sampleTools].reverse(), {
      query: '',
      topicId: 'all',
      sort: 'alphabetical',
    });
    expect(sortedAlpha.map((t) => t.name)).toEqual(['Cursor', 'Midjourney']);
  });

  it('uses a saved custom category instead of inferred topics for browsing', () => {
    const categorizedTool = { ...sampleTools[0], category: 'Video Generation' };

    expect(getCategoryOptions([categorizedTool])).toContain('Coding');
    expect(getCategoryOptions([categorizedTool])).toContain('Video Generation');
    expect(getPrimaryTopicLabel(categorizedTool)).toBe('Video Generation');
    expect(getToolTopicIds(categorizedTool)).toEqual(['custom:video generation']);
    expect(getAvailableTopics([categorizedTool])).toEqual([
      { id: 'custom:video generation', label: 'Video Generation', count: 1 },
    ]);
    expect(
      browseTools([categorizedTool], {
        query: '',
        topicId: 'custom:video generation',
        sort: 'newest',
      }),
    ).toEqual([categorizedTool]);
    expect(
      browseTools([categorizedTool], { query: '', topicId: 'coding', sort: 'newest' }),
    ).toEqual([]);
  });
});
