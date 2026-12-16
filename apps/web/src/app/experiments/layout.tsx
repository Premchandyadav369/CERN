import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'CERN Experiments Guide: ATLAS, CMS, LHCb, ALICE, FASER, NA62 & QTI',
  description:
    'Compare CERN flagship and specialized experiments—ATLAS, CMS, LHCb matter-antimatter asymmetry, ALICE quark-gluon plasma, FASERν forward neutrinos, NA62 rare kaons, CLOUD aerosols, and Quantum Technology Initiative.',
  path: '/experiments',
  keywords: ['CERN experiments list', 'ATLAS CMS LHCb ALICE explained', 'FASER NA62 CLOUD experiments'],
});

export default function ExperimentsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
