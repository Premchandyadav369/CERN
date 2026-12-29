import React from 'react';
import { buildBreadcrumbJsonLd, buildRouteMetadata, getSiteUrl } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'Side-by-Side Physics Scenario Compare Mode',
  description:
    'Compare real @cern-x/sim-core physics calculations side-by-side: superconducting magnets (NbTi vs Nb₃Sn), Carnot vs Otto heat engines, Si vs GaN bandgaps, Mars vs Venus survival, and Flash IMP vs Silver Surfer.',
  path: '/compare',
  keywords: ['physics comparison workbench', 'NbTi vs Nb3Sn', 'Carnot vs Otto efficiency', 'Si vs GaN LED bandgap'],
  useFileOgImage: true,
});

const breadcrumbLd = buildBreadcrumbJsonLd(getSiteUrl(), [
  { name: 'Home', path: '/' },
  { name: 'Compare Mode', path: '/compare' },
]);

export default function CompareLayout({ children }: { children: React.ReactNode }) {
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
