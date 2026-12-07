# React Lightweight Calendar – Documentation

Source of [calendar-react.com](https://calendar-react.com), the documentation for
[react-lightweight-calendar](https://www.npmjs.com/package/react-lightweight-calendar).

Built with [Next.js](https://nextjs.org) and [Nextra](https://nextra.site). The guides
and the examples page run live demos on the published package.

## Development

Requires Node 20.9 or newer.

```bash
npm install
npm run dev
```

Then open [http://localhost:3003](http://localhost:3003).

## Scripts

| Script              | What it does                                            |
| ------------------- | ------------------------------------------------------- |
| `npm run dev`       | Starts the dev server on port 3003.                     |
| `npm run build`     | Builds the static site and the search index (Pagefind). |
| `npm start`         | Serves the production build on port 3003.               |
| `npm run typecheck` | Type-checks the project.                                |

## Structure

| Path                            | Contents                                                                 |
| ------------------------------- | ------------------------------------------------------------------------ |
| `content/`                      | The pages, as MDX. `_meta.js` sets the order and the navigation.         |
| `components/demos/`             | The live demos used in the guides.                                       |
| `components/examples/sources/`  | The examples on the examples page. Each file is shown as its own source. |
| `components/examples/playground/` | The playground on the examples page and the code it generates.         |
| `app/`                          | Next.js App Router: layout, catch-all page, sitemap, robots, styles.     |
| `public/`                       | Static files: favicon, Open Graph image, manifest.                       |

## Environment

| Variable                       | Purpose                                         |
| ------------------------------ | ----------------------------------------------- |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS` | Google Analytics ID. Analytics is off if unset. |

## Notes

The search index is built by `scripts/build-search-index.mjs`, which runs after
`next build`. It reads the prerendered pages from `.next/server/app`, or from
`.next/server/route-cache` when Next.js builds with a deployment adapter as it does on
Vercel, and passes each page's URL to Pagefind explicitly.

`zod` is pinned to 4.1.x through `overrides` in `package.json`. Nextra 4.6.1 fails to
build with zod 4.6, which rejects a layout prop it leaves out. Remove the override once
a newer Nextra release supports it.

`npm audit` reports advisories in `zod`, `katex`, `mermaid` and `minimatch`. All of
them come from Nextra and run only at build time on this repository's own content;
the deployed site is static HTML. They clear once Nextra updates its dependencies.
