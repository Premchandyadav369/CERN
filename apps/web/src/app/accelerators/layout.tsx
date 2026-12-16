import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: 'CERN Accelerator Complex & Parton PDF Simulator (Linac4 → LHC → FCC)',
  description:
    'Trace protons step-by-step from hydrogen gas inside Linac4 through PSB, PS, SPS, the 27 km LHC dipole ring, and future 91 km FCC studies—plus interactive Bjorken-x gluon & quark Parton Distribution Functions.',
  path: '/accelerators',
  keywords: ['CERN accelerator complex explained', 'how LHC works', 'magnetic rigidity Brho simulator', 'Parton distribution functions'],
});

export default function AcceleratorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
