import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'CERN Open Data 13 TeV Explorer & Z0 Dimuon Mass Reconstruction',
  description:
    'Inspect authentic 13 TeV CERN Open Data event cutflows, transverse momentum spectra, and reconstruct the 91.19 GeV Z0 boson resonance bump interactively.',
  path: '/open-data',
  keywords: ['CERN Open Data tutorial', 'Z0 dimuon invariant mass reconstruction', '13 TeV CMS ATLAS open data'],
});

export default function OpenDataLayout({ children }: { children: React.ReactNode }) {
  return children;
}
