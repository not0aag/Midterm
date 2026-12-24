import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown';

describe('markdown', () => {
  it('renders headings, lists, and emphasis', () => {
    const html = renderMarkdown('# Title\n\n- **Bold** item\nA *note* with `code`');
    expect(html).toContain('<h1>Title</h1>');
    expect(html).toContain('<strong>Bold</strong>');
    expect(html).toContain('<em>note</em>');
    expect(html).toContain('<code>code</code>');
  });

  it('escapes raw HTML', () => {
    expect(renderMarkdown('<script>alert(1)</script>')).toContain('&lt;script&gt;');
  });
});
