import { DESCRIPTION, SITE_NAME, SITE_URL, getPages, pageUrl } from '../../lib/docs';

export const dynamic = 'force-static';

/** An index of the docs for AI agents, as proposed at https://llmstxt.org. */
export function GET() {
  const sections = new Map<string, string[]>();
  for (const page of getPages()) {
    const links = sections.get(page.section) ?? [];
    links.push(`- [${page.title}](${pageUrl(page.slug, true)}): ${page.description}`);
    sections.set(page.section, links);
  }

  const text = [
    `# ${SITE_NAME}`,
    `> ${DESCRIPTION}`,
    [
      'Install it with `npm install react-lightweight-calendar` and render `<Calendar data={items} activeTimeDateField="start-end" />`.',
      'Source code: https://github.com/jovanjenjic/react-lightweight-calendar',
      `Every page below is Markdown; all of them in one file: ${SITE_URL}/llms-full.txt`,
    ].join('\n'),
    ...[...sections].map(([title, links]) => `## ${title}\n\n${links.join('\n')}`),
  ].join('\n\n');

  return new Response(`${text}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
