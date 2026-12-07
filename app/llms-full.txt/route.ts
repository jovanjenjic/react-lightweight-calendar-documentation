import { getMarkdown, getPages, pageUrl } from '../../lib/docs';

export const dynamic = 'force-static';

/** The whole documentation as one Markdown file, for AI agents. */
export function GET() {
  const text = getPages()
    .map((page) => `Source: ${pageUrl(page.slug)}\n\n${getMarkdown(page.slug)}`)
    .join('\n---\n\n');

  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
