import nextra from 'nextra';

const withNextra = nextra({
  defaultShowCopyCode: true,
  search: { codeblocks: false },
});

export default withNextra({
  reactStrictMode: true,
  async redirects() {
    return [
      // Old addresses of the examples and styling pages.
      { source: '/usages', destination: '/examples', permanent: true },
      { source: '/customStyling', destination: '/styling', permanent: true },
    ];
  },
  async rewrites() {
    // Every page as Markdown for AI agents, such as /views.md (app/md/[slug]).
    return [{ source: '/:slug.md', destination: '/md/:slug' }];
  },
});
