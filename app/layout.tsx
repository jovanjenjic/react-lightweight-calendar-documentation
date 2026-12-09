import { GoogleAnalytics } from '@next/third-parties/google';
import type { Metadata } from 'next';
import { Footer, Layout, Navbar } from 'nextra-theme-docs';
import { Banner, Head } from 'nextra/components';
import { getPageMap } from 'nextra/page-map';
import type { ReactNode } from 'react';
import { DESCRIPTION, OG_IMAGE, SITE_NAME, SITE_URL } from '../lib/docs';
import 'nextra-theme-docs/style.css';
import './globals.css';
import './examples.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s – ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'react calendar',
    'react calendar component',
    'react event calendar',
    'react scheduler',
    'react drag and drop calendar',
    'react calendar drag and drop',
    'react week view',
    'react timeline calendar',
    'typescript calendar',
    'react-lightweight-calendar',
  ],
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    url: SITE_URL,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: '/favicon.png', apple: '/favicon.png' },
  manifest: '/manifest.webmanifest',
};

// What the site and the library are, for search engines (https://schema.org).
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
      description: DESCRIPTION,
      inLanguage: 'en',
    },
    {
      '@type': 'SoftwareSourceCode',
      name: 'react-lightweight-calendar',
      description: DESCRIPTION,
      url: SITE_URL,
      codeRepository: 'https://github.com/jovanjenjic/react-lightweight-calendar',
      programmingLanguage: 'TypeScript',
      runtimePlatform: 'React',
      license: 'https://opensource.org/licenses/MIT',
      author: { '@type': 'Person', name: 'Jovan Jenjić', url: 'https://github.com/jovanjenjic' },
      sameAs: [
        'https://www.npmjs.com/package/react-lightweight-calendar',
        'https://github.com/jovanjenjic/react-lightweight-calendar',
      ],
    },
  ],
};

const GA_ID = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS;

const banner = (
  <Banner storageKey="rlc-v3.2-release">
    Version 3.2 is out: drag and drop and resizing of events, like in Google Calendar.{' '}
    <a
      href="https://github.com/jovanjenjic/react-lightweight-calendar/blob/master/CHANGELOG.md#320"
      style={{ textDecoration: 'underline' }}
    >
      What's new →
    </a>
  </Banner>
);

const navbar = (
  <Navbar
    logo={<strong>React Lightweight Calendar</strong>}
    projectLink="https://github.com/jovanjenjic/react-lightweight-calendar"
  />
);

const footer = (
  <Footer>
    MIT {new Date().getFullYear()} ©{' '}
    <a href="https://github.com/jovanjenjic" target="_blank" rel="noreferrer">
      Jovan Jenjić
    </a>
    . React Lightweight Calendar.
  </Footer>
);

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <Head />
      <body>
        <script
          type="application/ld+json"
          // `<` is escaped so the JSON cannot close the script tag.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <Layout
          banner={banner}
          navbar={navbar}
          footer={footer}
          pageMap={await getPageMap()}
          docsRepositoryBase="https://github.com/jovanjenjic/react-lightweight-calendar-documentation/tree/master"
          editLink="Edit this page on GitHub"
          sidebar={{ defaultMenuCollapseLevel: 1 }}
        >
          {children}
        </Layout>
      </body>
      {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
    </html>
  );
}
