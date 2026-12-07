import type { MetadataRoute } from 'next';
import { getPages, pageUrl } from '../lib/docs';

export const dynamic = 'force-static';

// No `lastModified`: every build would claim that every page just changed.
export default function sitemap(): MetadataRoute.Sitemap {
  return getPages().map(({ slug }) => ({ url: pageUrl(slug) }));
}
