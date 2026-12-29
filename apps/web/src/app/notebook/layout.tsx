import React from 'react';
import { buildBreadcrumbJsonLd, buildRouteMetadata, getSiteUrl } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Interactive Lab Notebook & Snapshot Archive',
  description:
    'Save calibrated physics simulation snapshots locally from any PARTON lab, annotate observations, and export structured Markdown, JSON, or printable PDF lab reports.',
  path: '/notebook',
  keywords: ['physics lab notebook', 'simulation snapshots', 'reproducible lab report', 'PARTON notebook'],
  useFileOgImage: true,
});

const breadcrumbLd = buildBreadcrumbJsonLd(getSiteUrl(), [
  { name: 'Home', path: '/' },
  { name: 'Lab Notebook', path: '/notebook' },
]);

export default function NotebookLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      {children}
    </>
  );
}
