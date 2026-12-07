import type { Metadata } from 'next';
import { generateStaticParamsFor, importPage } from 'nextra/pages';
import { HOME_TITLE, OG_IMAGE, SITE_NAME } from '../../lib/docs';
import { useMDXComponents as getMDXComponents } from '../../mdx-components';

export const generateStaticParams = generateStaticParamsFor('mdxPath');

type PageProps = Readonly<{
  params: Promise<{ mdxPath?: string[] }>;
}>;

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const { metadata } = await importPage(params.mdxPath);
  const slug = params.mdxPath?.join('/');
  const url = `/${slug ?? ''}`;
  const title = slug ? `${metadata.title} – ${SITE_NAME}` : HOME_TITLE;
  const description = metadata.description ?? undefined;
  return {
    ...metadata,
    title: { absolute: title },
    // The Markdown version is for AI agents; see app/md/[slug].
    alternates: { canonical: url, types: { 'text/markdown': `/${slug ?? 'index'}.md` } },
    // Page-level Open Graph replaces the root one, so repeat the shared fields.
    openGraph: { type: 'website', siteName: SITE_NAME, url, title, description, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title, description },
  };
}

const Wrapper = getMDXComponents().wrapper!;

export default async function Page(props: PageProps) {
  const params = await props.params;
  const {
    default: MDXContent,
    toc,
    metadata,
    sourceCode,
  } = await importPage(params.mdxPath);
  return (
    <Wrapper toc={toc} metadata={metadata} sourceCode={sourceCode}>
      <MDXContent {...props} params={params} />
    </Wrapper>
  );
}
