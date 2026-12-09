import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import meta from '../content/_meta.js';

export const SITE_URL = 'https://calendar-react.com';
export const SITE_NAME = 'React Lightweight Calendar';
export const DESCRIPTION =
  'A lightweight, customizable React calendar component with drag and drop, and month, week, day and timeline views. ' +
  'Show events, bookings, reservations or any entity with ISO 8601 dates. TypeScript, React 18 and 19.';
/** The home page title: what people search for, not just the name. */
export const HOME_TITLE = `${SITE_NAME} – Drag & Drop React Event Calendar & Scheduler`;
export const OG_IMAGE = { url: '/og.png', width: 1200, height: 630, alt: SITE_NAME };

const CONTENT_DIR = join(process.cwd(), 'content');
const EXAMPLES_DIR = join(process.cwd(), 'components/examples/sources');

export interface DocPage {
  slug: string;
  title: string;
  description: string;
  /** The sidebar section the page is listed under. */
  section: string;
}

type MetaEntry = string | { title: string; type?: string; href?: string };

/** A page's address on the site, or of its Markdown version. */
export const pageUrl = (slug: string, markdown = false) =>
  markdown ? `${SITE_URL}/${slug}.md` : `${SITE_URL}/${slug === 'index' ? '' : slug}`;

function readPage(slug: string) {
  const source = readFileSync(join(CONTENT_DIR, `${slug}.mdx`), 'utf8');
  const [, frontmatter, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source)!;
  const field = (name: string) => new RegExp(`^${name}: (.*)$`, 'm').exec(frontmatter)?.[1] ?? '';
  return { title: field('title'), description: field('description'), body };
}

/** Every page in sidebar order, then the navbar pages such as About. */
export function getPages(): DocPage[] {
  let section = 'Getting started';
  const pages: DocPage[] = [];
  for (const [slug, entry] of Object.entries(meta as Record<string, MetaEntry>)) {
    if (typeof entry === 'object' && entry.type === 'separator') section = entry.title;
    // Separators and links to other places have no page of their own.
    if (typeof entry === 'object' && (entry.type === 'separator' || entry.href)) continue;
    const { title, description } = readPage(slug);
    pages.push({ slug, title, description, section });
  }
  return pages;
}

/**
 * A page as plain Markdown for AI agents: without imports and live demos, with
 * callouts as quotes, examples as their source code and absolute links.
 */
export function getMarkdown(slug: string): string {
  const lines: string[] = [];
  let inCode = false;
  let inCallout = false;
  for (const line of readPage(slug).body.split('\n')) {
    const text = line.trim();
    if (!inCode) {
      const callout = /^<Callout type="(\w+)">$/.exec(text);
      const card = /^<Cards\.Card title="([^"]+)" href="([^"]+)"/.exec(text);
      const example = /^<Example name="(\w+)"/.exec(text);
      if (callout) {
        inCallout = true;
        lines.push(callout[1] === 'warning' ? '> **Warning**' : '> **Note**', '>');
        continue;
      }
      if (text === '</Callout>') {
        inCallout = false;
        continue;
      }
      if (card) {
        lines.push(absoluteLinks(`- [${card[1]}](${card[2]})`, slug));
        continue;
      }
      if (example) {
        lines.push('```tsx', readExample(example[1]), '```');
        continue;
      }
      // Imports, layout components and live demos.
      if (text.startsWith('import ') || /^<\/?(Steps|Cards)\b/.test(text) || /^<[A-Z].*\/>$/.test(text)) {
        continue;
      }
    }
    if (text.startsWith('```')) inCode = !inCode;
    let out = inCode ? line : absoluteLinks(line, slug);
    if (inCallout) out = `> ${out.replace(/^ {2}/, '')}`.trimEnd();
    lines.push(out);
  }
  return `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

const absoluteLinks = (line: string, slug: string) =>
  line.replace(/\]\(\//g, `](${SITE_URL}/`).replace(/\]\(#/g, `](${pageUrl(slug)}#`);

function readExample(name: string) {
  const source = readFileSync(join(EXAMPLES_DIR, `${name}.tsx`), 'utf8');
  // The directive is for this Next.js site, as on the Examples page.
  return source.replace(/^'use client';\n+/, '').trimEnd();
}
