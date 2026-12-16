import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '1.9 K Superfluid Cryogenics, 16 T Nb3Sn Magnets & RF Cavity Twin',
  description:
    'Explore the cryogenic and electromagnetic engineering keeping 1,232 LHC dipole magnets superconducting at 1.9 K with 3D cryostat cutaways, He-II WebGL vortex shaders, UHV beam vacuum lifetime, and RF acceleration surfing.',
  path: '/engineering',
  keywords: ['superfluid helium 1.9 K LHC', 'NbTi Nb3Sn superconducting magnet quench', 'CERN cryogenics ultra high vacuum'],
});

export default function EngineeringLayout({ children }: { children: React.ReactNode }) {
  return children;
}
