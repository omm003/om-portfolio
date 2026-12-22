import { renderMarkdown } from './markdown.pipe';

describe('renderMarkdown', () => {
  it('renders paragraphs, bold and lists', () => {
    const html = renderMarkdown('Om has:\n- **Python**\n- LangChain\n\nThanks');
    expect(html).toBe('<p>Om has:</p><ul><li><strong>Python</strong></li><li>LangChain</li></ul><p>Thanks</p>');
  });

  it('renders numbered lists', () => {
    expect(renderMarkdown('1. One\n2. Two')).toBe('<ol><li>One</li><li>Two</li></ol>');
  });

  it('escapes raw HTML', () => {
    const html = renderMarkdown('<script>alert(1)</script>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
  });

  it('only links http(s) URLs and opens them safely', () => {
    expect(renderMarkdown('[repo](https://github.com/omm003)')).toContain(
      '<a href="https://github.com/omm003" target="_blank" rel="noopener noreferrer">repo</a>',
    );
    expect(renderMarkdown('[x](javascript:alert(1))')).not.toContain('<a');
  });

  it('auto-links bare URLs', () => {
    expect(renderMarkdown('See https://github.com/omm003 now')).toContain('href="https://github.com/omm003"');
  });
});
