import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'CERN Research Up to Today (Run 3, HL-LHC 2030, FCC-ee 2026 & arXiv)',
  description:
    'Explore active CERN research programs through Run 3, LS3 upgrades, High-Luminosity LHC (2030), SHiP Beam Dump Facility, FCC-ee 2026 European Strategy, ALPHA-g antimatter gravity, and live arXiv preprints.',
  path: '/research',
  keywords: ['CERN research 2026', 'HL-LHC upgrade 2030', 'FCC-ee Future Circular Collider', 'latest CERN arXiv papers'],
});

export default function ResearchLayout({ children }: { children: React.ReactNode }) {
  return children;
}
