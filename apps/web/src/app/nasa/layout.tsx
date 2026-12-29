import React from 'react';
import { buildBreadcrumbJsonLd, buildRouteMetadata, getSiteUrl } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'NASA Centre — Solar System, Artemis, JWST, Mars ISRU & Rockets',
  description:
    'Interactive educational NASA & JPL spaceflight centre on PARTON: explore the live 2026 deep-space fleet (Voyager 1 1 Light-Day, JWST, Nancy Grace Roman, Parker Solar Probe, Artemis II, Europa Clipper), Solar System Orrery, Mars Porkchop transfers, Artemis lunar landing, xEMU spacesuit survival, MOXIE/Sabatier ISRU, RS-25/F-1 propulsion, and live NOAA space weather.',
  path: '/nasa',
  keywords: [
    'NASA simulation centre',
    'Artemis lunar mission simulator',
    'JWST sunshield simulation',
    'Mars porkchop plot calculator',
    'NASA JPL solar system orrery',
    'Voyager 1 one light day',
    'spacesuit survival Mars',
  ],
});

const breadcrumbLd = buildBreadcrumbJsonLd(getSiteUrl(), [
  { name: 'Home', path: '/' },
  { name: 'NASA Exploration Centre', path: '/nasa' },
]);

export default function NasaLayout({ children }: { children: React.ReactNode }) {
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
