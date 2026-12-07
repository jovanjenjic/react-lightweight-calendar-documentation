import { getMarkdown, getPages, pageUrl } from '../../../lib/docs';

// Served at /<page>.md, see the rewrite in next.config.mjs.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return getPages().map(({ slug }) => ({ slug }));
}

/** A page as Markdown, for AI agents. Search engines keep the HTML page. */
export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return new Response(getMarkdown(slug), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Link: `<${pageUrl(slug)}>; rel="canonical"`,
    },
  });
}
