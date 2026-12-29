import React from 'react';
import { buildBreadcrumbJsonLd, buildRouteMetadata, getSiteUrl } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '44 Interactive Physics, Chemistry, CERN, Quantum, Fusion & Space Simulators',
  description:
    'Run 44 live real-time physics & chemistry simulations and 6 pointer-driven playgrounds in your browser: Core Physics Bench (FODO, Optics, Thermo, LEDs), LHC dynamics, Unsolved Science & Future Breakthroughs, Applied Spin-Offs (FLASH RT, ToF-PET, CHARM, Cryo-Quantum, LIGO/LISA), CERN Partner Labs, 9-in-1 Chemistry Suite, Planetary Survival, Marvel/DC Physics, and Starship landings.',
  path: '/simulations',
  keywords: ['online physics simulators', 'interactive chemistry simulator', 'VSEPR 3D geometry simulator', 'acid base titration simulator'],
  useFileOgImage: true,
});

const breadcrumbLd = buildBreadcrumbJsonLd(getSiteUrl(), [
  { name: 'Home', path: '/' },
  { name: '44 Interactive Simulators', path: '/simulations' },
]);

export default function SimulationsLayout({ children }: { children: React.ReactNode }) {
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
