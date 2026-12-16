import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '3D Underground LHC & 91 km FCC Tunnel Map + 22 CERN Projects',
  description:
    'Navigate an interactive 3D geo-tunnel topology comparing the 27 km LHC beneath Geneva and Lake Geneva to the 91 km Future Circular Collider, plus an archive of 22 CERN projects including the World Wide Web, ROOT, and Geant4.',
  path: '/projects',
  keywords: ['3D LHC tunnel map Geneva', '91 km FCC Future Circular Collider map', 'CERN World Wide Web ROOT Geant4 history'],
});

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
