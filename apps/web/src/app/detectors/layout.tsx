import { buildRouteMetadata } from '@/lib/seo';

export const metadata = buildRouteMetadata({
  title: '3D ATLAS & CMS Detector Digital Twins & Live 13 TeV Events',
  description:
    'Dissect interactive Three.js 3D models of ATLAS and CMS layered subdetectors (Pixel Tracker, ECAL PbWO4 crystals, HCAL, Toroid & Solenoid magnets, Muon chambers) and inspect real 13 TeV collision tracks.',
  path: '/detectors',
  keywords: ['3D ATLAS detector model', 'CMS vs ATLAS comparison', 'particle detector layers explained', '13 TeV collision event display'],
});

export default function DetectorsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
